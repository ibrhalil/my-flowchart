import type { Mermaid } from 'mermaid'

import type { AppTheme, DiagramLayout } from '../types/project'
import { rt } from '../lib/i18nRuntime'

let initialized: string | null = null
let renderCounter = 0
let renderQueue: Promise<void> = Promise.resolve()

let mermaidPromise: Promise<Mermaid> | null = null
function loadMermaid(): Promise<Mermaid> {
  mermaidPromise ??= import('mermaid').then(({ default: mermaid }) => mermaid)
  mermaidPromise.catch(() => {
    mermaidPromise = null
  })
  return mermaidPromise
}

let elkRegistered = false
async function ensureElk(mermaid: Mermaid): Promise<void> {
  if (elkRegistered) return
  const { default: elkLayouts } = await import('@mermaid-js/layout-elk')
  mermaid.registerLayoutLoaders(elkLayouts)
  elkRegistered = true
}

const APP_THEME_TO_MERMAID: Record<AppTheme, 'default' | 'dark'> = {
  light: 'default',
  dark: 'dark',
}

function baseConfig(theme: AppTheme, layout: DiagramLayout) {
  return {
    startOnLoad: false,
    securityLevel: 'strict' as const,
    theme: APP_THEME_TO_MERMAID[theme],
    suppressErrorRendering: true,
    layout,
    flowchart: {
      useMaxWidth: false,
      curve: 'basis' as const,
      wrappingWidth: 200,
    },
    sequence: { useMaxWidth: false },
    gantt: { useMaxWidth: false },
    pie: { useMaxWidth: false },
  }
}

function genId(): string {
  renderCounter += 1
  return `mmd-${Date.now().toString(36)}-${renderCounter}`
}

function configureMermaid(mermaid: Mermaid, theme: AppTheme, layout: DiagramLayout) {
  const key = `${theme}:${layout}`
  if (initialized === key) return
  mermaid.initialize(baseConfig(theme, layout))
  initialized = key
}

async function renderOne(code: string, theme: AppTheme, layout: DiagramLayout): Promise<string> {
  const mermaid = await loadMermaid()
  const trimmed = code.trim()
  if (layout === 'elk') await ensureElk(mermaid)
  configureMermaid(mermaid, theme, layout)

  if (!trimmed) {
    throw new Error(rt('preview.emptySource'))
  }

  const { svg } = await mermaid.render(genId(), trimmed)
  const doc = new DOMParser().parseFromString(svg, 'text/html')
  const svgEl = doc.querySelector('svg')
  if (!svgEl) {
    throw new Error(rt('preview.svgParseError'))
  }
  svgEl.setAttribute('aria-label', rt('preview.mermaidAriaLabel'))

  return new XMLSerializer().serializeToString(svgEl)
}

class RenderCancelledError extends Error {
  constructor() {
    super('Render cancelled')
    this.name = 'RenderCancelledError'
  }
}

/**
 * `signal` iptal edilmiş işler sıraya gelmeden atlanır; aksi halde her tuş vuruşunun çizimi
 * son çizimi geciktirir.
 */
export function renderMermaid(
  code: string,
  theme: AppTheme,
  layout: DiagramLayout,
  signal?: AbortSignal,
): Promise<string> {
  const result = renderQueue.then(() => {
    if (signal?.aborted) throw new RenderCancelledError()
    return renderOne(code, theme, layout)
  })
  renderQueue = result.then(() => undefined, () => undefined)
  return result
}

export async function canParse(code: string): Promise<boolean> {
  const trimmed = code.trim()
  if (!trimmed) return true
  try {
    const mermaid = await loadMermaid()
    await mermaid.parse(trimmed)
    return true
  } catch {
    return false
  }
}

export function parseError(err: unknown): string {
  if (err instanceof Error) return err.message
  if (typeof err === 'string') return err
  return rt('preview.unknownRenderError')
}
