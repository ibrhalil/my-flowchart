export type DiagramType =
  | 'flowchart'
  | 'sequenceDiagram'
  | 'classDiagram'
  | 'stateDiagram'
  | 'erDiagram'
  | 'gantt'
  | 'pie'
  | 'user-journey'
  | 'gitGraph'
  | 'mindmap'
  | 'timeline'
  | 'quadrant'
  | 'requirement'
  | 'architecture'
  | 'xychart'
  | 'block'
  | 'kanban'
  | 'c4'
  | 'sankey'
  | 'packet'
  | 'treemap'
  | 'radar'
  | 'railroad'
  | 'ishikawa'
  | 'venn'
  | 'wardley'
  | 'cynefin'
  | 'usecase'
  | 'treeView'
  | 'eventmodeling'
  | 'agentflow'
  | 'json'
  | 'zenuml'
  | 'info'
  | 'other'

export type AppTheme = 'light' | 'dark'
export type Locale = 'en' | 'tr'

/** Mermaid 13'ün `layout` adları; ELK olanlar `@mermaid-js/layout-elk` paketini ister. */
export type DiagramLayout = 'elk' | 'elk.stress' | 'elk.force' | 'elk.mrtree' | 'layered' | 'tidy-tree' | 'grid'

export const DIAGRAM_LAYOUTS: readonly DiagramLayout[] = [
  'elk',
  'elk.stress',
  'elk.force',
  'elk.mrtree',
  'layered',
  'tidy-tree',
  'grid',
]

/** `auto`: diyagram, arayüzün açık/koyu temasını izler. */
export type DiagramTheme =
  | 'auto'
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

export const DIAGRAM_THEMES: readonly DiagramTheme[] = [
  'auto',
  'default',
  'dark',
  'classic',
  'classic-dark',
  'base',
  'forest',
  'neutral',
  'neo',
  'neo-dark',
  'redux',
  'redux-dark',
  'redux-color',
  'redux-dark-color',
]

/** Koyu zemine çizilen tema aileleri; önizleme kartı ve PNG arka planı buna göre seçilir. */
const DARK_DIAGRAM_THEMES: ReadonlySet<DiagramTheme> = new Set<DiagramTheme>([
  'dark',
  'classic-dark',
  'neo-dark',
  'redux-dark',
  'redux-dark-color',
])

export function isDarkDiagramTheme(diagramTheme: DiagramTheme, appTheme: AppTheme): boolean {
  if (diagramTheme === 'auto') return appTheme === 'dark'
  return DARK_DIAGRAM_THEMES.has(diagramTheme)
}

export type LineHops = 'arc' | 'gap' | 'off'
export const LINE_HOPS: readonly LineHops[] = ['arc', 'gap', 'off']

/** Önizleme biçimi; `svg` kayıtlı değer olarak kalır (arayüzde "Diyagram"), `tree` sözdizimi ağacı. */
export type PreviewFormat = 'svg' | 'text' | 'tree'
export const PREVIEW_FORMATS: readonly PreviewFormat[] = ['svg', 'text', 'tree']

export type AsciiCharset = 'unicode' | 'ascii'
export const ASCII_CHARSETS: readonly AsciiCharset[] = ['unicode', 'ascii']

export interface ProjectFile {
  title: string
  /** Kısa açıklama; `.md` çıktısının üstünde gösterilir */
  description?: string
  code: string
  theme: AppTheme
  pngScale: number
  updatedAt: number
}

/** Şablonun gösterdiği kişileştirme özellikleri; galeride rozet olarak görünür. */
export type TemplateFeature =
  | 'style'
  | 'shapes'
  | 'icons'
  | 'markdown'
  | 'math'
  | 'handDrawn'
  | 'themeVariables'

/** Şablonun görselini verdiği görünüm ayarları; şablon yüklenirken uygulanır. */
export interface TemplateLook {
  handDrawn?: boolean
  markdownLabels?: boolean
  math?: boolean
  /** Mevcut listeye eklenecek ikon paketleri, boşlukla ayrılır (`fa mdi`) */
  iconPacks?: string
}

export interface TemplateEntry {
  id: string
  type: DiagramType
  title: string
  description: string
  /** EN arayüzde gösterilecek başlık (yoksa `title` kullanılır) */
  titleEn?: string
  /** EN arayüzde gösterilecek açıklama (yoksa `description` kullanılır) */
  descriptionEn?: string
  code: string
  /** EN arayüzde yüklenecek kaynak (yoksa `code` kullanılır) */
  codeEn?: string
  features?: readonly TemplateFeature[]
  look?: TemplateLook
}

export interface HistoryEntry {
  id: string
  title: string
  code: string
  /** Snapshot anındaki açıklama (eski kayıtlarda bulunmayabilir) */
  description?: string
  savedAt: number
}

export const DIAGRAM_TYPE_LABELS: Record<DiagramType, string> = {
  flowchart: 'Flowchart',
  sequenceDiagram: 'Sequence',
  classDiagram: 'Class',
  stateDiagram: 'State',
  erDiagram: 'Entity Relationship',
  gantt: 'Gantt',
  pie: 'Pie',
  'user-journey': 'User Journey',
  gitGraph: 'Git Graph',
  mindmap: 'Mindmap',
  timeline: 'Timeline',
  quadrant: 'Quadrant',
  requirement: 'Requirement',
  architecture: 'Architecture',
  xychart: 'XY Chart',
  block: 'Block',
  kanban: 'Kanban',
  c4: 'C4',
  sankey: 'Sankey',
  packet: 'Packet',
  treemap: 'Treemap',
  radar: 'Radar',
  railroad: 'Railroad',
  ishikawa: 'Fishbone',
  venn: 'Venn',
  wardley: 'Wardley Map',
  cynefin: 'Cynefin',
  usecase: 'Use Case',
  treeView: 'Tree View',
  eventmodeling: 'Event Modeling',
  agentflow: 'Agent Flow',
  json: 'JSON / YAML',
  zenuml: 'ZenUML',
  info: 'Info',
  other: 'Diğer',
}
