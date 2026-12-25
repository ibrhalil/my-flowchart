/**
 * Mermaid'in ayrıştırma sonucunu (`mermaid.prepare()` ile alınan AST) önizlemede gösterilecek
 * düz bir ağaca indirger. Her diyagram türünün AST'si aynı biçimdedir: `{ type, range,
 * children?, ...özellikler }`; türün kendi bilgileri özellik olarak kalır.
 */
import type { SyntaxTree, SyntaxTreeNode } from './types'

interface Range {
  start: number
  end: number
}

type Fields = Record<string, unknown>

const isRecord = (v: unknown): v is Fields =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

const isRange = (v: unknown): v is Range =>
  isRecord(v) && typeof v.start === 'number' && typeof v.end === 'number'

/** Etiket tanımı (`{ text, type, range }`): düğüm değil, ait olduğu düğümün özniteliği. */
const isLabel = (v: unknown): v is Fields => isRecord(v) && typeof v.text === 'string'

const isAstNode = (v: unknown): v is Fields =>
  isRecord(v) && typeof v.type === 'string' && isRange(v.range) && typeof v.text !== 'string'

/** Atlanan alanlar: `type` ve `range` zaten gösterilir. */
const HIDDEN_KEYS = new Set(['id', 'type', 'range'])

const MAX_ATTR_LENGTH = 80

function lineStarts(code: string): number[] {
  const starts = [0]
  for (let i = 0; i < code.length; i += 1) {
    if (code.charCodeAt(i) === 10) starts.push(i + 1)
  }
  return starts
}

function locate(starts: number[], offset: number): { line: number; column: number } {
  let lo = 0
  let hi = starts.length - 1
  while (lo < hi) {
    const mid = (lo + hi + 1) >>> 1
    if (starts[mid] <= offset) lo = mid
    else hi = mid - 1
  }
  return { line: lo + 1, column: offset - starts[lo] + 1 }
}

/** `2:3–2:11` ya da satırlar ayrıysa `2:3–4:1`. */
function formatPosition(starts: number[], range: Range): string {
  const from = locate(starts, range.start)
  const to = locate(starts, range.end)
  const head = `${from.line}:${from.column}`
  return from.line === to.line ? `${head}–${to.column}` : `${head}–${to.line}:${to.column}`
}

function formatValue(value: unknown, starts: number[]): string {
  if (typeof value === 'string') return JSON.stringify(value)
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (isRange(value)) return formatPosition(starts, value)
  if (isLabel(value)) {
    const text = JSON.stringify(value.text)
    return value.type === 'markdown' ? `${text} (markdown)` : text
  }
  const text = JSON.stringify(value) ?? String(value)
  return text.length > MAX_ATTR_LENGTH ? `${text.slice(0, MAX_ATTR_LENGTH - 1)}…` : text
}

/** Düğümün tür adının yanına gelen kısa özet. */
function summaryOf(node: Fields): string {
  const parts: string[] = []
  if (typeof node.name === 'string') parts.push(node.name)
  if (typeof node.from === 'string' && typeof node.to === 'string') {
    parts.push(`${node.from} → ${node.to}`)
  }
  const label = isLabel(node.label) ? node.label : isLabel(node.title) ? node.title : null
  if (label) parts.push(JSON.stringify(label.text))
  if (typeof node.keyword === 'string') parts.push(node.keyword)
  if (typeof node.direction === 'string') parts.push(node.direction)
  return parts.join(' ')
}

function toNode(node: Fields, starts: number[]): SyntaxTreeNode {
  const attrs: SyntaxTreeNode['attrs'] = []
  const children: SyntaxTreeNode[] = []

  for (const [key, value] of Object.entries(node)) {
    if (HIDDEN_KEYS.has(key) || value === undefined || value === null) continue
    const items = Array.isArray(value) ? value : [value]
    for (const item of items) {
      if (isAstNode(item)) children.push(toNode(item, starts))
    }
    const rest = items.filter((item) => !isAstNode(item) && item !== undefined && item !== null)
    if (rest.length) {
      attrs.push({ key, value: rest.map((item) => formatValue(item, starts)).join(', ') })
    }
  }

  const range = node.range as Range
  return {
    type: String(node.type),
    summary: summaryOf(node),
    range: { start: range.start, end: range.end },
    position: formatPosition(starts, range),
    attrs,
    children,
  }
}

function countNodes(node: SyntaxTreeNode): number {
  return 1 + node.children.reduce((sum, child) => sum + countNodes(child), 0)
}

/**
 * `prepare()` sonucunun `parse.ast` alanı. `ast` yalnız `output.dataAst` açıkken üretilir;
 * eksikse boş ağaç döner.
 */
export function toSyntaxTree(ast: unknown, code: string, diagramType: string): SyntaxTree {
  if (!isAstNode(ast)) return { diagramType, nodeCount: 0, root: null }
  const root = toNode(ast, lineStarts(code))
  return { diagramType, nodeCount: countNodes(root), root }
}
