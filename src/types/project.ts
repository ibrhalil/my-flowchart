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
  | 'other'

export type AppTheme = 'light' | 'dark'
export type DiagramLayout = 'elk' | 'layered'
export type Locale = 'en' | 'tr'

export interface ProjectFile {
  title: string
  /** Kısa açıklama; `.md` çıktısının üstünde gösterilir */
  description?: string
  code: string
  theme: AppTheme
  pngScale: number
  updatedAt: number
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
  other: 'Diğer',
}
