import type { AppTheme, AsciiCharset, DiagramLayout, DiagramTheme, LineHops } from '../types/project'
import { rt } from '../lib/i18nRuntime'
import { createEngine, type MermaidEngine } from './mermaid/engine'
import type {
  IconPackSource,
  MermaidThemeName,
  MermaidWorkerCall,
  RenderConfig,
  RenderFormat,
  RenderOutput,
  SyntaxTree,
} from './mermaid/types'
import { MermaidWorkerClient, WorkerFailedError } from './mermaid/workerClient'

export type {
  IconPackSource,
  RenderConfig,
  RenderFormat,
  RenderOutput,
  RenderWarning,
  SyntaxTree,
  SyntaxTreeNode,
} from './mermaid/types'

/** Çizimi etkileyen kullanıcı ayarları; `toRenderConfig` bunu worker'a giden düz nesneye çevirir. */
export interface RenderSettings {
  theme: AppTheme
  diagramTheme: DiagramTheme
  layout: DiagramLayout
  lineHops: LineHops
  handDrawn: boolean
  markdownLabels: boolean
  math: boolean
  /** Ham ayar metni: boşlukla ayrılmış `ad` ya da `ad=https://…` paketleri */
  iconPacks: string
  fontFamily: string
  asciiCharset: AsciiCharset
  /** Metin görünümünün en fazla genişliği (karakter); 0 = sınırsız */
  asciiMaxWidth: number
}

const APP_THEME_TO_MERMAID: Record<AppTheme, MermaidThemeName> = {
  light: 'default',
  dark: 'dark',
}

const ICONIFY_API = 'https://api.iconify.design/'
/** Etiket ikonları (`fa:fa-car`) Font Awesome önekleriyle yazılır; Iconify'da bunlar FA6 paketlerinde. */
const LABEL_PREFIX_PACKS: Record<string, string> = {
  fa: 'fa6-solid',
  fas: 'fa6-solid',
  fab: 'fa6-brands',
  far: 'fa6-regular',
}
const ICON_PACK_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/i
const MAX_ICON_PACKS = 16

/**
 * `fa mdi logos` → Iconify API'sinden, diyagram başına yalnız kullanılan ikonlar;
 * `mdi=https://…/mdi.json` → verilen adresten paketin tamamı.
 */
export function parseIconPacks(input: string): IconPackSource[] {
  const packs: IconPackSource[] = []
  for (const token of input.split(/[\s,]+/)) {
    if (!token || packs.length >= MAX_ICON_PACKS) continue
    const eq = token.indexOf('=')
    const name = eq === -1 ? token : token.slice(0, eq)
    if (!ICON_PACK_NAME_RE.test(name) || packs.some((pack) => pack.name === name)) continue

    if (eq === -1) {
      packs.push({ name, url: `${ICONIFY_API}${LABEL_PREFIX_PACKS[name] ?? name}.json`, whole: false })
      continue
    }
    let custom: URL
    try {
      custom = new URL(token.slice(eq + 1))
    } catch {
      continue
    }
    if (custom.protocol !== 'https:' && custom.protocol !== 'http:') continue
    packs.push({ name, url: custom.toString(), whole: true })
  }
  return packs
}

export function toRenderConfig(s: RenderSettings): RenderConfig {
  const theme: MermaidThemeName =
    s.diagramTheme === 'auto' ? APP_THEME_TO_MERMAID[s.theme] : s.diagramTheme
  return {
    theme,
    layout: s.layout,
    lineHops: s.lineHops === 'off' ? false : s.lineHops,
    handDrawn: s.handDrawn,
    markdownAlwaysOn: s.markdownLabels,
    fontFamily: s.fontFamily.trim().slice(0, 200),
    ascii: {
      charset: s.asciiCharset,
      ...(s.asciiMaxWidth > 0 ? { maxWidth: Math.round(s.asciiMaxWidth) } : {}),
    },
    math: s.math,
    iconPacks: parseIconPacks(s.iconPacks),
  }
}

/**
 * Bu kadar süre çizim yapılmayınca worker kapatılır. Yüklenmiş modüller (Mermaid, ELK,
 * MathJax…) bellekten silinemez; worker'ı kapatmak onları bırakmanın tek yoludur. Sonraki
 * çizim worker'ı yeniden başlatır; parçalar tarayıcı önbelleğinden gelir.
 */
const WORKER_IDLE_MS = 120_000

let worker: MermaidWorkerClient | null = null
let workerDisabled = false
let fallbackEngine: MermaidEngine | null = null
let idleTimer: ReturnType<typeof setTimeout> | null = null

/** Worker bu ortamda çalışmıyorsa null: açılamadıysa ya da bir kez çöktüyse bir daha denenmez. */
function getWorker(): MermaidWorkerClient | null {
  if (workerDisabled) return null
  if (!worker || worker.stopped) worker = new MermaidWorkerClient()
  if (worker.broken) {
    workerDisabled = true
    worker = null
  }
  return worker
}

function armIdleRelease(): void {
  if (idleTimer) clearTimeout(idleTimer)
  idleTimer = worker && !worker.broken ? setTimeout(releaseWorker, WORKER_IDLE_MS) : null
}

/** Render worker'ını şimdi kapatır; bekleyen iş olmamalıdır. */
export function releaseWorker(): void {
  if (idleTimer) clearTimeout(idleTimer)
  idleTimer = null
  worker?.dispose()
  worker = null
}

/**
 * Çizimi önce worker'a verir. Worker bu ortamda çalışmıyorsa (açılamadı ya da çöktü) iş ana iş
 * parçacığında çalışır; zaman aşımında worker yeniden başlatılır ve iş hata olarak döner.
 */
function dispatch(job: MermaidWorkerCall): Promise<unknown> {
  const client = getWorker()
  const engine = (fallbackEngine ??= createEngine())
  const runHere = (): Promise<unknown> =>
    job.type === 'parse'
      ? engine.parse(job.code)
      : job.type === 'tree'
        ? engine.syntaxTree(job.request)
        : engine.render(job.request)
  if (!client) return runHere()
  if (idleTimer) clearTimeout(idleTimer)
  return client
    .call(job)
    .catch((err: unknown) => {
      if (err instanceof WorkerFailedError && err.reason !== 'timeout') return runHere()
      throw err
    })
    .finally(armIdleRelease)
}

class RenderCancelledError extends Error {
  constructor() {
    super('Render cancelled')
    this.name = 'RenderCancelledError'
  }
}

let renderQueue: Promise<unknown> = Promise.resolve()

/** İşleri geliş sırasında tek tek çalıştırır; başarısız iş kuyruğu durdurmaz. */
function enqueue<T>(job: () => Promise<T>): Promise<T> {
  const result: Promise<T> = renderQueue.then(job, job)
  renderQueue = result.catch(() => undefined)
  return result
}

function workerFailure(err: unknown): unknown {
  return err instanceof WorkerFailedError && err.reason === 'timeout'
    ? new Error(rt('preview.renderTimeout'))
    : err
}

/** SVG dizesini belge olarak ayrıştırıp kök `<svg>` öğesini erişilebilir adıyla döndürür. */
function prepareSvg(svg: string): string {
  const doc = new DOMParser().parseFromString(svg, 'text/html')
  const svgEl = doc.querySelector('svg')
  if (!svgEl) {
    throw new Error(rt('preview.svgParseError'))
  }
  svgEl.setAttribute('aria-label', rt('preview.mermaidAriaLabel'))
  return new XMLSerializer().serializeToString(svgEl)
}

/**
 * Diyagramı çizer. `signal` iptal edilmiş işler sıraya gelmeden atlanır; aksi halde her tuş
 * vuruşunun çizimi son çizimi geciktirir. Çizim Web Worker'ında çalışır; worker yoksa ana iş
 * parçacığında.
 */
export function renderDiagram(
  code: string,
  config: RenderConfig,
  format: RenderFormat,
  signal?: AbortSignal,
): Promise<RenderOutput> {
  const trimmed = code.trim()
  return enqueue(async () => {
    if (signal?.aborted) throw new RenderCancelledError()
    if (!trimmed) throw new Error(rt('preview.emptySource'))
    let out: RenderOutput
    try {
      out = (await dispatch({ type: 'render', request: { code: trimmed, format, config } })) as RenderOutput
    } catch (err) {
      throw workerFailure(err)
    }
    return out.format === 'svg' ? { ...out, svg: prepareSvg(out.svg) } : out
  })
}

/** Kaynağın sözdizimi ağacı; konumlar kırpılmış kaynağa göredir. */
export function getSyntaxTree(
  code: string,
  config: RenderConfig,
  signal?: AbortSignal,
): Promise<SyntaxTree> {
  const trimmed = code.trim()
  return enqueue(async () => {
    if (signal?.aborted) throw new RenderCancelledError()
    if (!trimmed) throw new Error(rt('preview.emptySource'))
    try {
      return (await dispatch({ type: 'tree', request: { code: trimmed, format: 'svg', config } })) as SyntaxTree
    } catch (err) {
      throw workerFailure(err)
    }
  })
}

export async function canParse(code: string): Promise<boolean> {
  const trimmed = code.trim()
  if (!trimmed) return true
  try {
    return (await dispatch({ type: 'parse', code: trimmed })) === true
  } catch {
    return false
  }
}

export function parseError(err: unknown): string {
  if (err instanceof Error) return err.message
  if (typeof err === 'string') return err
  return rt('preview.unknownRenderError')
}
