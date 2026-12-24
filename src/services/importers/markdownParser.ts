export interface ParsedMarkdown {
  title?: string
  description?: string
  mermaidBlocks: string[]
}

const FRONTMATTER_RE = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/

const FENCE_RE = /^(\s*)(`{3,}|~{3,})(.*)$/

function decodeValue(raw: string): string {
  const v = raw.trim()
  if (v.length >= 2 && v.startsWith('"') && v.endsWith('"')) {
    try {
      const parsed: unknown = JSON.parse(v)
      if (typeof parsed === 'string') return parsed
    } catch {
      // JSON olarak ayrıştırılamadı — tırnakları kaldırarak devam et
      return v.slice(1, -1)
    }
  }
  return v
}

function parseFrontmatter(input: string): { title?: string; description?: string } {
  const m = input.match(FRONTMATTER_RE)
  if (!m) return {}
  const fm = m[1]
  const get = (key: string): string | undefined => {
    const line = fm.match(new RegExp(`^${key}:\\s*(.*)$`, 'mi'))
    if (!line) return undefined
    const v = line[1].trim()
    return v ? decodeValue(v) : undefined
  }
  return { title: get('title'), description: get('description') }
}

function collectMermaidBlocks(input: string): string[] {
  const blocks: string[] = []
  const lines = input.split(/\r?\n/)
  let fence: { char: string; len: number; mermaid: boolean } | null = null
  let buf: string[] = []

  for (const line of lines) {
    const m = line.match(FENCE_RE)
    if (fence) {
      // Kapanış çiti: aynı karakter, en az aynı uzunluk ve boş bilgi dizesi
      if (m && m[2][0] === fence.char && m[2].length >= fence.len && !m[3].trim()) {
        if (fence.mermaid) blocks.push(buf.join('\n').trim())
        fence = null
        buf = []
      } else if (fence.mermaid) {
        buf.push(line)
      }
      continue
    }
    if (!m) continue
    // Mermaid dışı bloklar da izlenir; aksi halde örnek olarak gösterilen ` ```mermaid ` satırı diyagram sanılır.
    fence = { char: m[2][0], len: m[2].length, mermaid: m[3].trim().toLowerCase() === 'mermaid' }
    buf = []
  }
  return blocks
}

export function parseMarkdown(input: string): ParsedMarkdown {
  const result: ParsedMarkdown = { mermaidBlocks: collectMermaidBlocks(input) }

  const fm = parseFrontmatter(input)
  result.title = fm.title
  result.description = fm.description

  if (!result.title) {
    const h = input.match(/^#\s+(.+)$/m)
    if (h) result.title = h[1].trim()
  }

  return result
}
