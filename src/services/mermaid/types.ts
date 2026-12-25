import type { AsciiCharset, DiagramLayout } from '../../types/project'

/** Mermaid 13'ün tema adları; `auto` bu dosyaya gelmeden arayüz temasına göre çözülür. */
export type MermaidThemeName =
  | 'default'
  | 'dark'
  | 'classic'
  | 'classic-dark'
  | 'base'
  | 'forest'
  | 'neutral'
  | 'neo'
  | 'neo-dark'
  | 'redux'
  | 'redux-dark'
  | 'redux-color'
  | 'redux-dark-color'

/** Iconify paketi: `name` paketin öneki (diyagramda bu adla anılır), `url` Iconify JSON adresi. */
export interface IconPackSource {
  name: string
  url: string
  /**
   * `false`: adres bir Iconify API'si; `?icons=` ile yalnız diyagramın kullandığı ikonlar istenir.
   * `true`: adres paketin tamamını verir, olduğu gibi indirilir.
   */
  whole: boolean
}

/** Çizime giden ayarlar; yapılandırılmış klonlanabilir olduğu için Web Worker'a doğrudan postalanır. */
export interface RenderConfig {
  theme: MermaidThemeName
  layout: DiagramLayout
  lineHops: false | 'arc' | 'gap'
  handDrawn: boolean
  markdownAlwaysOn: boolean
  fontFamily: string
  ascii: { charset: AsciiCharset; maxWidth?: number }
  math: boolean
  iconPacks: IconPackSource[]
}

export type RenderFormat = 'svg' | 'ascii'

export interface RenderWarning {
  code: string
  message: string
  /** Metin çıktısında `ASCII_DROPPED` uyarısının hangi özellik için verildiği (`layout`, `style`…) */
  feature?: string
}

export interface SvgRenderOutput {
  format: 'svg'
  svg: string
  width: number
  height: number
  diagramType: string
  warnings: RenderWarning[]
}

export interface TextRenderOutput {
  format: 'ascii'
  text: string
  columns: number
  rows: number
  diagramType: string
  warnings: RenderWarning[]
}

export type RenderOutput = SvgRenderOutput | TextRenderOutput

export interface RenderRequest {
  code: string
  format: RenderFormat
  config: RenderConfig
}

export interface RenderErrorInfo {
  message: string
  /** Mermaid hata kodu (`SYNTAX`, `SEMANTIC`, `UNSUPPORTED_DIAGRAM`, `LIMIT`…); altyapı hatalarında yok. */
  code?: string
}

/** Sözdizimi ağacının bir düğümü: Mermaid'in AST düğümü, kaynaktaki yeriyle. */
export interface SyntaxTreeNode {
  type: string
  /** Kısa özet: ad, kimden-kime, etiket, yön… */
  summary: string
  /** Kaynak metindeki (kırpılmış) konumu; editörde seçim için */
  range: { start: number; end: number }
  /** `satır:sütun` olarak konum (1 tabanlı) */
  position: string
  attrs: { key: string; value: string }[]
  children: SyntaxTreeNode[]
}

export interface SyntaxTree {
  diagramType: string
  nodeCount: number
  root: SyntaxTreeNode | null
}

/** Ana iş parçacığının worker'a gönderdiği iş; her biri `id` ile yanıtlanır. */
export type MermaidWorkerCall =
  | { type: 'render'; request: RenderRequest }
  | { type: 'tree'; request: RenderRequest }
  | { type: 'parse'; code: string }

export type MermaidWorkerRequest = MermaidWorkerCall & { id: number }

/** Diyagram hataları `ok: false` olarak döner; worker'ın çökmesi `error` olayıyla ulaşır. */
export type MermaidWorkerResponse =
  | { id: number; ok: true; result: unknown }
  | { id: number; ok: false; error: RenderErrorInfo }
