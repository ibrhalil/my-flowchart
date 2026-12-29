/**
 * Mermaid 13 çizim motoru. DOM gerektirmez: Web Worker'da (`mermaid.worker.ts`) ve worker
 * kullanılamadığında ana iş parçacığında aynı kod çalışır.
 */
import type { IconifyJSON, Mermaid } from 'mermaid'

import { toSyntaxTree } from './syntaxTree'
import type {
  IconPackSource,
  RenderConfig,
  RenderOutput,
  RenderRequest,
  RenderWarning,
  SyntaxTree,
} from './types'

export interface MermaidEngine {
  render(request: RenderRequest): Promise<RenderOutput>
  /** Kaynağı ayrıştırıp sözdizimi ağacını verir; söz dizimi hatasında reddeder. */
  syntaxTree(request: RenderRequest): Promise<SyntaxTree>
  parse(code: string): Promise<boolean>
}

let mermaidPromise: Promise<Mermaid> | null = null

function loadMermaid(): Promise<Mermaid> {
  mermaidPromise ??= import('mermaid').then(({ default: mermaid }) => mermaid)
  mermaidPromise.catch(() => {
    mermaidPromise = null
  })
  return mermaidPromise
}

const isElk = (layout: string): boolean => layout === 'elk' || layout.startsWith('elk.')

const IN_WORKER = typeof document === 'undefined' && typeof self !== 'undefined'

/**
 * elkjs, belge nesnesi olmayan bir ortamda (`Web Worker`) yüklenirken kendini host'un
 * `self.onmessage`'ı olarak kurar ve `FakeWorker`'ını dışa aktarmaz; bu yüzden ELK "worker
 * desteklemez". Yüklenme anında kısa süreli bir `document` verilerek normal kol seçtirilir.
 * elkjs burada, shim varken değerlendirilir; Mermaid'in ilk ELK çiziminde shim olmadan
 * yüklemesinin önüne geçilir.
 */
async function loadElk(mermaid: Mermaid): Promise<void> {
  if (!IN_WORKER) {
    const { default: elkLayouts } = await import('@mermaid-js/layout-elk')
    mermaid.registerLayoutLoaders(elkLayouts)
    return
  }
  const scope = self as unknown as { document?: object }
  scope.document = {}
  try {
    const [{ default: elkLayouts }] = await Promise.all([
      import('@mermaid-js/layout-elk'),
      import('@mermaid-js/layout-elk/sync'),
    ])
    mermaid.registerLayoutLoaders(elkLayouts)
  } finally {
    delete scope.document
  }
}

/** Etiket ikonu: `fa:fa-car` → `fa` paketinden `car`. Kural, ikon eklentisininkiyle aynıdır. */
const LABEL_ICON_RE = /\b(fa[bdklrs]?):fa-([\w-]+)/g
/** Şekil ikonu: `icon: "logos:aws"`, `::icon(mdi:fire)`, `icon(fa:book)`. */
const GLYPH_ICON_RE = /\bicon\b["'`]*\s*[:=(]\s*["'`]?([a-z0-9][a-z0-9-]*):([a-z][\w-]*)/g
/** Mimari diyagram ikonu: `service api(logos:aws)`. */
const ARCHITECTURE_ICON_RE = /\b(?:service|junction)\b[^\n(]*\(\s*([a-z0-9][a-z0-9-]*):([a-z][\w-]*)\s*\)/g

const ICON_RES = [LABEL_ICON_RE, GLYPH_ICON_RE, ARCHITECTURE_ICON_RE]

/** Kaynağın `pack` paketinden istediği ikon adları. */
export function iconNamesIn(text: string, pack: string): string[] {
  const names = new Set<string>()
  for (const re of ICON_RES) {
    re.lastIndex = 0
    let m: RegExpExecArray | null
    while ((m = re.exec(text)) !== null) {
      if (m[1] === pack) names.add(m[2])
    }
  }
  return [...names]
}

/** Font Awesome paketleri (`fa`, `fas`…): Iconify'de ikon adları `fa-` öneksiz durur. */
const FA_PACK_RE = /^fa[bdklrs]?$/

const withoutFaPrefix = (name: string): string => name.replace(/^fa-/, '')

/**
 * Etiketlerde `fa:fa-car` eklenti tarafından `car` olarak okunur; şekil ikonlarında (`icon: "fa:fa-car"`)
 * ve zihin haritası `::icon()`'unda ise `fa-car` aranır. İndirilen pakete takma ad eklenerek iki yazım da bulunur.
 */
function withFaAliases(data: IconifyJSON, names: readonly string[]): IconifyJSON {
  const icons = { ...data.icons }
  let added = false
  for (const name of names) {
    const short = withoutFaPrefix(name)
    if (name === short || !icons[short] || icons[name]) continue
    icons[name] = icons[short]
    added = true
  }
  return added ? { ...data, icons } : data
}

/** Tam paketi ya da (Iconify API'sinde) yalnız `names` ikonlarını indirir. */
async function fetchIconPack(pack: IconPackSource, names: readonly string[]): Promise<IconifyJSON> {
  const faPack = FA_PACK_RE.test(pack.name)
  const wanted = faPack ? [...new Set(names.map(withoutFaPrefix))] : names
  const url = pack.whole
    ? pack.url
    : `${pack.url}${pack.url.includes('?') ? '&' : '?'}icons=${encodeURIComponent(wanted.join(','))}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Icon pack "${pack.name}" could not be downloaded (${res.status})`)
  const data: unknown = await res.json()
  if (
    !data ||
    typeof data !== 'object' ||
    typeof (data as { prefix?: unknown }).prefix !== 'string' ||
    typeof (data as { icons?: unknown }).icons !== 'object'
  ) {
    throw new Error(`Icon pack "${pack.name}" has none of the requested icons (${wanted.join(', ')})`)
  }
  return faPack ? withFaAliases(data as IconifyJSON, names) : (data as IconifyJSON)
}

function mermaidConfig(cfg: RenderConfig) {
  return {
    startOnLoad: false,
    securityLevel: 'strict' as const,
    suppressErrorRendering: true,
    theme: cfg.theme,
    lineHops: cfg.lineHops,
    markdownAlwaysOn: cfg.markdownAlwaysOn,
    ...(cfg.handDrawn ? { handDrawn: true } : {}),
    ...(cfg.fontFamily ? { fontFamily: cfg.fontFamily } : {}),
    ascii: { charset: cfg.ascii.charset, ...(cfg.ascii.maxWidth ? { maxWidth: cfg.ascii.maxWidth } : {}) },
    flowchart: { useMaxWidth: false, curve: 'basis' as const, wrappingWidth: 200, layout: cfg.layout },
    class: { layout: cfg.layout },
    state: { layout: cfg.layout },
    er: { layout: cfg.layout },
    // Şerit diyagramları (`swimlane-beta`) `flowchart.layout`'ı da okur; kendi motorunda kalsınlar.
    swimlane: { layout: 'swimlane' },
    sequence: { useMaxWidth: false },
    gantt: { useMaxWidth: false },
    pie: { useMaxWidth: false },
  }
}

type PlainWarning = Pick<RenderWarning, 'code' | 'message' | 'feature'>

function plainWarnings(warnings: readonly PlainWarning[]): RenderWarning[] {
  return warnings.map(({ code, message, feature }) => ({ code, message, ...(feature ? { feature } : {}) }))
}

let renderCounter = 0

function genId(): string {
  renderCounter += 1
  return `mmd-${Date.now().toString(36)}-${renderCounter}`
}

export function createEngine(): MermaidEngine {
  const registered = { elk: false, tidyTree: false, grid: false, plugins: false, math: false }
  // Paket adı → son yüklenen ikon listesi; liste değişince yükleyici yeniden kaydedilir.
  const iconPackRequests = new Map<string, string>()
  let configuredKey: string | null = null

  async function configure(mermaid: Mermaid, cfg: RenderConfig): Promise<void> {
    const key = JSON.stringify(cfg)
    if (configuredKey === key) return

    if (isElk(cfg.layout) && !registered.elk) {
      await loadElk(mermaid)
      registered.elk = true
    }
    if (cfg.layout === 'tidy-tree' && !registered.tidyTree) {
      const { default: tidyTreeLayouts } = await import('@mermaid-js/layout-tidy-tree')
      mermaid.registerLayoutLoaders(tidyTreeLayouts)
      registered.tidyTree = true
    }
    if (cfg.layout === 'grid' && !registered.grid) {
      const { default: gridLayouts } = await import('@mermaid-js/layout-grid')
      mermaid.registerLayoutLoaders(gridLayouts)
      registered.grid = true
    }
    if (!registered.plugins) {
      const [handDrawn, icons] = await Promise.all([
        import('@mermaid-js/plugin-hand-drawn/loader'),
        import('@mermaid-js/plugin-icons/loader'),
      ])
      await mermaid.registerPlugins([handDrawn.handDrawnLoader, icons.iconsLoader])
      registered.plugins = true
    }
    if (cfg.math && !registered.math) {
      const { math } = await import('@mermaid-js/plugin-math')
      await mermaid.registerPlugins([math])
      registered.math = true
    }

    mermaid.initialize(mermaidConfig(cfg))
    configuredKey = key
  }

  /**
   * Yalnız kaynağın kullandığı ikonlar istenir. Aynı ad yeniden kaydedildiğinde paket yeniden
   * yüklenir; yükleyici ise ancak diyagram o paketi andığında çalışır.
   */
  function syncIconPacks(mermaid: Mermaid, packs: readonly IconPackSource[], text: string): void {
    for (const pack of packs) {
      const names = iconNamesIn(text, pack.name)
      const key = JSON.stringify(names)
      if (names.length === 0 || iconPackRequests.get(pack.name) === key) continue
      mermaid.registerIconPacks([{ name: pack.name, loader: () => fetchIconPack(pack, names) }])
      iconPackRequests.set(pack.name, key)
    }
  }

  return {
    async render(request) {
      const mermaid = await loadMermaid()
      await configure(mermaid, request.config)
      const text = request.code.trim()
      if (!text) throw new Error('Empty diagram source.')

      syncIconPacks(mermaid, request.config.iconPacks, text)

      if (request.format === 'ascii') {
        const out = await mermaid.render(genId(), text, { format: 'ascii' })
        return {
          format: 'ascii',
          text: out.text,
          columns: out.columns,
          rows: out.rows,
          diagramType: out.diagramType,
          warnings: plainWarnings(out.warnings),
        }
      }
      const out = await mermaid.render(genId(), text)
      return {
        format: 'svg',
        svg: out.svg,
        width: out.width,
        height: out.height,
        diagramType: out.diagramType,
        warnings: plainWarnings(out.warnings),
      }
    },

    async syntaxTree(request) {
      const mermaid = await loadMermaid()
      await configure(mermaid, request.config)
      const text = request.code.trim()
      if (!text) throw new Error('Empty diagram source.')
      // Tam ağaç yalnız `dataAst` ile üretilir. Çizimler bu seçenek kapalıyken yapılır ki
      // SVG'ye `data-ast` öznitelikleri taşınmasın; bu yüzden seçenek çağrı başına verilir.
      const prepared = await mermaid.prepare(text, { config: { output: { dataAst: true } } })
      return toSyntaxTree((prepared.parse as { ast?: unknown }).ast, text, prepared.diagramType)
    },

    async parse(code) {
      const mermaid = await loadMermaid()
      await mermaid.parse(code)
      return true
    },
  }
}
