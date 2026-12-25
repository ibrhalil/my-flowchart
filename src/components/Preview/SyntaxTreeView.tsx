import { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'

import type { SyntaxTreeNode } from '../../services/mermaidRenderer'

interface SyntaxTreeViewProps {
  root: SyntaxTreeNode
  /** Düğüme tıklanınca: ait olduğu kaynak editörde seçilir. */
  onReveal: (node: SyntaxTreeNode) => void
}

/** Daha küçük ağaçlar tümüyle açık gösterilir; büyüklerde ilk iki düzey. */
const ALWAYS_OPEN_NODES = 30
const INDENT = 14

function countNodes(node: SyntaxTreeNode): number {
  return 1 + node.children.reduce((sum, child) => sum + countNodes(child), 0)
}

/** Açık başlayacak düğümlerin yolları. Yaprakların açıklığı anlamsız olduğundan yalnız dallar sayılır. */
function defaultExpanded(root: SyntaxTreeNode): ReadonlySet<string> {
  const all = countNodes(root) <= ALWAYS_OPEN_NODES
  const open = new Set<string>()
  const visit = (node: SyntaxTreeNode, path: string, depth: number) => {
    if (node.children.length === 0) return
    if (all || depth < 2) open.add(path)
    node.children.forEach((child, i) => visit(child, `${path}.${i}`, depth + 1))
  }
  visit(root, 'r', 0)
  return open
}

/** Tür adına göre renk: ilişkiler, öğeler, yapı. Yalnız görsel bir ipucudur. */
function toneOf(type: string): string {
  if (/edge|link|relation|transition|message|arrow|include|extend/i.test(type)) return 'text-warning'
  if (/node|vertex|class|state|entity|participant|actor|slice|field|task|frame|note|domain|item|block/i.test(type)) {
    return 'text-success'
  }
  if (/header|document|directive|title|config/i.test(type)) return 'text-primary'
  return 'text-text'
}

export function SyntaxTreeView({ root, onReveal }: SyntaxTreeViewProps) {
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => defaultExpanded(root))
  const [selected, setSelected] = useState<string | null>(null)

  const toggle = (path: string) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      if (!next.delete(path)) next.add(path)
      return next
    })

  const select = (path: string, node: SyntaxTreeNode) => {
    setSelected(path)
    onReveal(node)
  }

  return (
    <ul role="tree" className="py-2">
      <NodeRows
        node={root}
        path="r"
        depth={0}
        expanded={expanded}
        selected={selected}
        onToggle={toggle}
        onSelect={select}
      />
    </ul>
  )
}

interface NodeRowsProps {
  node: SyntaxTreeNode
  path: string
  depth: number
  expanded: ReadonlySet<string>
  selected: string | null
  onToggle: (path: string) => void
  onSelect: (path: string, node: SyntaxTreeNode) => void
}

function NodeRows({ node, path, depth, expanded, selected, onToggle, onSelect }: NodeRowsProps) {
  const hasChildren = node.children.length > 0
  const isOpen = hasChildren && expanded.has(path)
  const isSelected = selected === path

  return (
    <li role="none">
      <div
        role="treeitem"
        aria-level={depth + 1}
        aria-expanded={hasChildren ? isOpen : undefined}
        aria-selected={isSelected}
        className={`rounded-md ${isSelected ? 'bg-primary-soft' : 'hover:bg-bg-subtle'}`}
      >
        <div className="flex items-start" style={{ paddingLeft: depth * INDENT }}>
          <button
            type="button"
            tabIndex={-1}
            disabled={!hasChildren}
            onClick={() => onToggle(path)}
            className="flex h-6 w-5 shrink-0 items-center justify-center text-text-subtle disabled:cursor-default"
          >
            {hasChildren ? (
              isOpen ? (
                <ChevronDown size={12} />
              ) : (
                <ChevronRight size={12} />
              )
            ) : (
              <span className="h-3 w-3 border-l border-dashed border-border-strong" />
            )}
          </button>
          <button
            type="button"
            onClick={() => onSelect(path, node)}
            className="flex min-w-0 flex-1 items-baseline gap-2 py-1 pr-3 text-left"
          >
            <span className={`shrink-0 font-mono text-xs font-semibold ${toneOf(node.type)}`}>
              {node.type}
            </span>
            {node.summary ? (
              <span className="min-w-0 truncate text-xs text-text-muted">{node.summary}</span>
            ) : null}
            <span className="ml-auto shrink-0 font-mono text-2xs tabular-nums text-text-subtle">
              {node.position}
            </span>
          </button>
        </div>
      </div>

      {node.attrs.length ? (
        <dl
          className="mb-1 flex flex-wrap gap-x-3 gap-y-0.5 border-l border-border-strong py-1 pl-3 font-mono text-2xs leading-relaxed"
          style={{ marginLeft: depth * INDENT + 20 }}
        >
          {node.attrs.map((attr) => (
            <div key={attr.key} className="flex min-w-0 gap-1">
              <dt className="shrink-0 text-text-muted">{attr.key}:</dt>
              <dd className="break-all text-text-subtle">{attr.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {isOpen ? (
        <ul role="group">
          {node.children.map((child, i) => {
            const childPath = `${path}.${i}`
            return (
              <NodeRows
                key={childPath}
                node={child}
                path={childPath}
                depth={depth + 1}
                expanded={expanded}
                selected={selected}
                onToggle={onToggle}
                onSelect={onSelect}
              />
            )
          })}
        </ul>
      ) : null}
    </li>
  )
}
