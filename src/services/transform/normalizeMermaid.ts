/**
 * Flowchart/graph kaynağını ASCII-güvenli hale getirir: etiketli okları `-->|"etiket"|`
 * biçimine çevirir, ASCII dışı/boşluklu kimlikleri n1, n2… kimliklerine taşır.
 * Diğer diyagram türlerine, tırnak içeriğine, `%%` yorumlarına ve frontmatter'a dokunmaz.
 * Kapanmamış etiketleri kapatan `closeUnclosedLabels` da aynı satır sınıflandırmasını kullanır.
 */

import { FRONTMATTER_RE, diagramBody } from './diagramBody'

export const DIRECTIVE_RE =
  /^(%%|subgraph\b|end\b|classDef\b|class\b|linkStyle\b|style\b|click\b|direction\b|accTitle\b|accDescr\b|graph\b|flowchart\b)/i

/** Çok satırlı açıklama bloğunun açılışı (`accDescr {`); gövde ilk `}` karakterine dek düz metindir. */
export const ACC_DESCR_BLOCK_OPEN_RE = /^\s*accDescr\s*\{/i

const VALID_ASCII_ID_RE = /^[A-Za-z_][A-Za-z0-9_-]*$/

// `>`: asimetrik şekil (`id>etiket]`).
const SHAPE_START_RE = /[[({<"]|>/

const HAS_WORD_CHAR_RE = /[A-Za-z0-9_\p{L}\p{N}]/u

interface LabeledEdgeRule {
  re: RegExp
  render: (m: RegExpMatchArray) => string
}

// Etiketin ok'a bitişik yazılması da geçerlidir (`A--etiket-->B`); boşluk zorunlu değildir.
const LABELED_EDGE_RULES: LabeledEdgeRule[] = [
  {
    // A -- etiket --> B  /  A -- "etiket" --> B  (--- ve ---> varyantlarıyla)
    re: /^\s*--\s*(?:"([^"\n]*)"|([^"\n|[\]{}()<>-]+?))\s*(--->|-->|---)\s*/,
    render: (m) => ` ${m[3]}|"${m[1] ?? m[2] ?? ''}"| `,
  },
  {
    // A -. etiket .-> B  /  A -. etiket .- B
    re: /^\s*-\.\s*(?:"([^"\n]*)"|([^"\n|[\]{}()<>.|,;=&-]+?))\s*\.(->)?\s*/,
    render: (m) => ` -.${m[3] ? '->' : ''}|"${m[1] ?? m[2] ?? ''}"| `,
  },
  {
    // A == etiket ==> B  /  A == etiket === B
    re: /^\s*==\s*(?:"([^"\n]*)"|([^"\n|[\]{}()<>\-=]+?))\s*(===>|==>|===)\s*/,
    render: (m) => ` ${m[3]}|"${m[1] ?? m[2] ?? ''}"| `,
  },
]

/**
 * Tırnak dışındaki düz ok belirteçleri (opsiyonel `|etiket|` son ekiyle); tam biçimler Mermaid
 * lexer'ıyla aynıdır. Son grup, tamamlanmamış okları (`--`, `==`, `-.`) kimlik sanılmasın diye atlar.
 */
const ARROW_AT =
  /^(\s*)(~~~|[xo<]?(?:-{2,}[-xo>]|={2,}[=xo>]|-?\.+-[xo>]?|-\.|--|==))(\s*)(\|[^|\n]*\|)?(\s*)/

export interface NormalizeReport {
  code: string
  renamed: number
  quoted: number
  /** İşlem yapılmadıysa true (zaten güvenli veya flowchart değil) */
  unchanged: boolean
}

/** Yalnızca ilk anlamlı satıra bakar; başka türlerdeki "Graph database" gibi satırlar yanlış alarm vermez. */
export function isFlowchartLike(code: string): boolean {
  return /^\s*(flowchart|graph)\b/i.test(diagramBody(code))
}

interface NormalizeContext {
  existingIds: Set<string>
  renameMap: Map<string, string>
  counter: number
  renamed: number
  quoted: number
}

function genId(ctx: NormalizeContext): string {
  for (;;) {
    ctx.counter += 1
    const candidate = `n${ctx.counter}`
    if (!ctx.existingIds.has(candidate)) {
      ctx.existingIds.add(candidate)
      return candidate
    }
  }
}

function splitStatements(line: string): string[] {
  const parts: string[] = []
  let buf = ''
  let inQuote = false
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (ch === '"') {
      inQuote = !inQuote
      buf += ch
    } else if (ch === ';' && !inQuote) {
      parts.push(buf)
      buf = ''
    } else {
      buf += ch
    }
  }
  parts.push(buf)
  return parts
}

function findCommentIndex(line: string): number {
  let inQuote = false
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (ch === '"') inQuote = !inQuote
    else if (!inQuote && ch === '%' && line[i + 1] === '%') return i
  }
  return -1
}

function splitAmp(seg: string): string[] {
  const parts: string[] = []
  let buf = ''
  let inQuote = false
  for (let i = 0; i < seg.length; i += 1) {
    const ch = seg[i]
    if (ch === '"') {
      inQuote = !inQuote
      buf += ch
    } else if (ch === '&' && !inQuote) {
      parts.push(buf)
      buf = ''
    } else {
      buf += ch
    }
  }
  parts.push(buf)
  return parts
}

function normalizeNodeSegment(seg: string, ctx: NormalizeContext): string {
  const leadMatch = seg.match(/^\s*/)
  const trailMatch = seg.match(/\s*$/)
  const lead = leadMatch ? leadMatch[0] : ''
  const trail = trailMatch ? trailMatch[0] : ''
  const core = seg.slice(lead.length, seg.length - trail.length)
  if (!core) return seg

  // Kenar kimliği (`A e1@--> B`): `@` öncesindeki ilk sözcük düğümdür, kalanı kenarın kimliğidir.
  const edgeId = core.match(/^([^\s@]+)(\s+[^\s@]*)?@$/)
  let idPart = edgeId ? edgeId[1] : core
  const edgeSuffix = edgeId ? `${edgeId[2] ?? ''}@` : ''

  const shapeIdx = idPart.search(SHAPE_START_RE)
  let shapePart = ''
  if (shapeIdx !== -1) {
    shapePart = idPart.slice(shapeIdx)
    idPart = idPart.slice(0, shapeIdx)
    // Yeni şekil sözdizimi (`A@{ shape: doc }`): `@` kimliğin değil şeklin parçasıdır.
    if (shapePart.startsWith('{') && idPart.endsWith('@')) {
      shapePart = `@${shapePart}`
      idPart = idPart.slice(0, -1)
    }
  }

  // className ayrıştırması: ID:::cls
  const colonIdx = idPart.indexOf('::')
  const realId = colonIdx === -1 ? idPart : idPart.slice(0, colonIdx)
  const classSuffix = colonIdx === -1 ? '' : idPart.slice(colonIdx)

  if (!realId.trim()) return seg

  if (VALID_ASCII_ID_RE.test(realId)) return seg

  // Harf/rakam içermeyen parça (ok kalıntısı, noktalama) → dokunma
  if (!HAS_WORD_CHAR_RE.test(realId)) return seg

  let newId = ctx.renameMap.get(realId)
  if (!newId) {
    newId = genId(ctx)
    ctx.renameMap.set(realId, newId)
  }
  ctx.renamed += 1

  if (shapePart) {
    return `${lead}${newId}${classSuffix}${shapePart}${trail}`
  }
  return `${lead}${newId}[${realId}]${classSuffix}${edgeSuffix}${trail}`
}

function normalizeTextSegment(seg: string, ctx: NormalizeContext): string {
  if (!seg.trim()) return seg
  return splitAmp(seg)
    .map((part) => normalizeNodeSegment(part, ctx))
    .join('&')
}

function normalizeStatement(stmt: string, ctx: NormalizeContext): string {
  let out = ''
  let buf = ''
  let inQuote = false
  let i = 0

  const flush = () => {
    out += normalizeTextSegment(buf, ctx)
    buf = ''
  }

  while (i < stmt.length) {
    const ch = stmt[i]
    if (ch === '"') {
      inQuote = !inQuote
      buf += ch
      i += 1
      continue
    }
    if (!inQuote) {
      const rest = stmt.slice(i)
      let handled = false
      for (const rule of LABELED_EDGE_RULES) {
        const m = rest.match(rule.re)
        if (m) {
          flush()
          out += rule.render(m)
          if (m[2] !== undefined) ctx.quoted += 1
          i += m[0].length
          handled = true
          break
        }
      }
      if (handled) continue
      const am = rest.match(ARROW_AT)
      if (am) {
        flush()
        out += am[0]
        i += am[0].length
        continue
      }
    }
    buf += ch
    i += 1
  }
  flush()
  return out
}

function normalizeFlowLine(line: string, ctx: NormalizeContext): string {
  const trimmed = line.trim()
  if (!trimmed) return line

  const commentIdx = findCommentIndex(line)
  const head = commentIdx === -1 ? line : line.slice(0, commentIdx)
  const tail = commentIdx === -1 ? '' : line.slice(commentIdx)

  const processed = splitStatements(head)
    .map((stmt) => normalizeStatement(stmt, ctx))
    .join(';')

  return processed + tail
}

function applyRenamesToDirective(line: string, map: Map<string, string>): string {
  if (map.size === 0) return line
  const st = line.match(/^(\s*)(style|click)\s+(\S+)([\s\S]*)$/i)
  if (st) {
    const repl = map.get(st[3]) ?? st[3]
    return `${st[1]}${st[2]} ${repl}${st[4]}`
  }
  const cl = line.match(/^(\s*)class\s+([^\s]+)\s+(\S+)\s*$/i)
  if (cl) {
    const ids = cl[2]
      .split(',')
      .map((id) => map.get(id) ?? id)
      .join(',')
    return `${cl[1]}class ${ids} ${cl[3]}`
  }
  // Alt diyagram tanımı da izlemeli; aksi halde ona bağlanan kenar (`Ürün --> C`) yeni düğüm açar.
  const sg = line.match(/^(\s*)subgraph\s+([^\s[\]]+)(\s*\[[^\]]*\])?\s*$/i)
  if (sg) {
    const repl = map.get(sg[2])
    if (repl) {
      return sg[3]
        ? `${sg[1]}subgraph ${repl}${sg[3]}`
        : `${sg[1]}subgraph ${repl}[${sg[2]}]`
    }
  }
  return line
}

export function normalizeMermaid(input: string): NormalizeReport {
  if (!isFlowchartLike(input)) {
    return { code: input, renamed: 0, quoted: 0, unchanged: true }
  }

  const reserved = new Set<string>([
    'flowchart',
    'graph',
    'subgraph',
    'end',
    'direction',
    'classDef',
    'class',
    'linkStyle',
    'style',
    'click',
    'TB',
    'TD',
    'BT',
    'RL',
    'LR',
  ])

  for (const m of input.matchAll(/([A-Za-z_][A-Za-z0-9_-]*)/g)) {
    reserved.add(m[1])
  }

  const ctx: NormalizeContext = {
    existingIds: reserved,
    renameMap: new Map(),
    counter: 0,
    renamed: 0,
    quoted: 0,
  }

  const { frontmatter, processed, isDirective } = mapFlowLines(input, (line) =>
    normalizeFlowLine(line, ctx),
  )

  // Rename'ler belgenin sonunda keşfedilmiş olabilir: direktif referansları ikinci geçişte güncellenir.
  const out = processed.map((text, idx) =>
    isDirective[idx] ? applyRenamesToDirective(text, ctx.renameMap) : text,
  )

  const code = frontmatter + out.join('\n')
  const unchanged = code === input
  return { code, renamed: ctx.renamed, quoted: ctx.quoted, unchanged }
}

interface FlowPass {
  frontmatter: string
  /** Gövde satırlarıyla aynı sırada; direktif ve blok satırları olduğu gibi. */
  processed: string[]
  /** Düğüm kimliğine başvurabilen satır: yeniden adlandırma geçişinde güncellenir. */
  isDirective: boolean[]
}

/**
 * Frontmatter'ı ayırır; direktif, yorum ve blok satırlarına (`%%{…}%%`, `accDescr {…}`) dokunmaz,
 * kalan her satırı `onFlowLine`'dan geçirir.
 */
function mapFlowLines(input: string, onFlowLine: (line: string) => string): FlowPass {
  const { frontmatter, body } = splitFrontmatter(input)
  const processed: string[] = []
  const isDirective: boolean[] = []
  let inDirective = false
  let inAccDescrBlock = false

  for (const line of body.split('\n')) {
    if (inDirective) {
      if (/\}%%/.test(line)) inDirective = false
      processed.push(line)
      isDirective.push(true)
      continue
    }
    if (/^\s*%%\{/.test(line)) {
      if (!/\}%%/.test(line)) inDirective = true
      processed.push(line)
      isDirective.push(true)
      continue
    }
    if (inAccDescrBlock) {
      if (line.includes('}')) inAccDescrBlock = false
      // Gövde düz metin: düğüme çevrilmediği gibi yeniden adlandırma geçişine de girmez.
      processed.push(line)
      isDirective.push(false)
      continue
    }
    if (ACC_DESCR_BLOCK_OPEN_RE.test(line)) {
      if (!line.includes('}')) inAccDescrBlock = true
      processed.push(line)
      isDirective.push(true)
      continue
    }
    if (DIRECTIVE_RE.test(line.trim())) {
      processed.push(line)
      isDirective.push(true)
      continue
    }
    processed.push(onFlowLine(line))
    isDirective.push(false)
  }
  return { frontmatter, processed, isDirective }
}

// Şekil açılışı: kimlikten sonra gelen `[`, `(`, `{`, `>` ve ardından sürüklediği karakterler (`((`, `([`, `[~`…).
const SHAPE_OPENER_RE = /^[[({>][({[>~\\/]*/
// Açılıştan hemen önce gelebilen karakter: kimlik karakteri ya da yeni şekil sözdiziminin `@`'i (`A@{ … }`).
const SHAPE_AFTER_RE = /[\p{L}\p{N}_@]/u
const SHAPE_PAIRS: Record<string, string> = { '[': ']', '(': ')', '{': '}', '>': ']' }

/** `((` → `))`, `([` → `])`, `[~` → `~]` gibi: açılışı ters çevirip köşeli karakterleri eşleştirir. */
function shapeCloser(opener: string): string {
  return [...opener]
    .reverse()
    .map((ch) => SHAPE_PAIRS[ch] ?? ch)
    .join('')
}

/** Metnin sonunda kapatıcının en uzun önekinin uzunluğu (`A[[x]` için `]]`'den 1). */
function closerPrefixLength(text: string, closer: string): number {
  let len = Math.min(text.length, closer.length)
  while (len > 0 && !text.endsWith(closer.slice(0, len))) len -= 1
  return len
}

// Etiketi bitiren bağlantı belirteçleri: `&` zinciri ve tam oklar (`-->`, `---`, `-.->`, `==>`, `~~~`,
// `x-->`, `<-->`); tamamlanmamış oklar (`--`, `==`) sayılmaz.
const LINK_RE = /^(?:&|[xo<]?(?:-{2,}[-xo>]|={2,}[=xo>]|-?\.+-[xo>]?|~~~+))/
// Bağlantıdan sonra yeni bir düğüm şekli başlıyor: `--> B[`, `--> B("…")`.
const NODE_AFTER_LINK_RE = /^\s*[\p{L}\p{N}_@-]+["`]?[[({>]/u

/** Metin bağlantıyla (`-->`, `&`) ya da etiketli oka (`-- etiket -->`) başlıyorsa uzunluğu; yoksa 0. */
function linkLength(text: string): number {
  const plain = text.match(LINK_RE)
  if (plain) return plain[0].length
  for (const rule of LABELED_EDGE_RULES) {
    const labeled = text.match(rule.re)
    if (labeled) return labeled[0].length
  }
  return 0
}

/**
 * `at` konumundaki bağlantının önündeki boşluklardan önce şekli kapatır. Etiketin sonuna karışmış
 * kapatıcı parçası yerinde kalır, açık tırnak onun önüne gelir (`A["Başla]` → `A["Başla"]`).
 */
function closeBeforeLink(stmt: string, at: number, closer: string, inQuote: boolean): string {
  let cut = at
  while (cut > 0 && /\s/.test(stmt[cut - 1])) cut -= 1
  const kept = closerPrefixLength(stmt.slice(0, cut), closer)
  const head = stmt.slice(0, cut - kept)
  return `${head}${inQuote ? '"' : ''}${closer}${stmt.slice(cut)}`
}

/**
 * Deyimdeki ilk kapanmamış şekli kapatır: bağlantıdan önce (`A[Etiket --> B`) ya da deyimin sonunda
 * (`B[Etiket`); açık tırnak da kapatılır.
 */
function closeOpenShape(stmt: string): string {
  let inQuote = false
  let inPipe = false
  let closer: string | null = null
  for (let i = 0; i < stmt.length; i += 1) {
    const ch = stmt[i]
    if (ch === '"') {
      inQuote = !inQuote
      continue
    }

    if (closer !== null) {
      const rest = stmt.slice(i)
      if (rest.startsWith(closer)) {
        if (!inQuote) {
          i += closer.length - 1
          closer = null
          continue
        }
        // Tırnak açık ama kapatıcıdan sonra bağlantı geliyor: kapatıcı gerçektir, eksik olan tırnaktır.
        if (linkLength(rest.slice(closer.length).trimStart())) return `${stmt.slice(0, i)}"${rest}`
        continue
      }
      const link = linkLength(rest)
      if (link) {
        // Açık şekilde bağlantı: bağlantıdan sonra kapatıcı yoksa ya da ondan önce yeni şekil açılıyorsa
        // etiket bağlantının önünde biter; aksi halde bağlantı etiketin içindedir (`A[x --> y]`).
        // Tırnak içindeyse yalnız bağlantıdan sonra yeni düğüm başlaması yeter (`A["Başla --> B["Bitir"]`).
        const end = i + link
        const after = stmt.slice(end)
        const next = stmt.indexOf(closer, end)
        const unlabeled = next === -1 || /[[({]/.test(after.slice(0, next - end))
        if (inQuote ? NODE_AFTER_LINK_RE.test(after) : unlabeled) {
          return closeBeforeLink(stmt, i, closer, inQuote)
        }
        i = end - 1
      }
      continue
    }

    if (inQuote) continue
    if (ch === '|') {
      inPipe = !inPipe
      continue
    }
    if (inPipe) continue
    if (SHAPE_AFTER_RE.test(stmt[i - 1] ?? '')) {
      const opener = stmt.slice(i).match(SHAPE_OPENER_RE)
      if (opener) {
        closer = shapeCloser(opener[0])
        i += opener[0].length - 1
      }
    }
  }
  if (closer === null) return stmt
  // Kapatıcı sondaki boşluklardan önce, eksik kapatıcı parçasının yerine gelir (`A[[x]` → `A[[x]]`).
  const ws = stmt.match(/\s*$/)?.[0] ?? ''
  const body = stmt.slice(0, stmt.length - ws.length)
  const kept = closerPrefixLength(body, closer)
  return `${body.slice(0, body.length - kept)}${inQuote ? '"' : ''}${closer}${ws}`
}

/** Her geçiş bir şekil kapattığından en fazla açılış sayısı kadar geçiş yeter. */
function closeOpenShapes(stmt: string): string {
  let out = stmt
  const passes = (stmt.match(/[[({>]/g) ?? []).length
  for (let n = 0; n < passes; n += 1) {
    const next = closeOpenShape(out)
    if (next === out) break
    out = next
  }
  return out
}

function closeFlowLine(line: string): string {
  if (!line.trim()) return line
  const commentIdx = findCommentIndex(line)
  const head = commentIdx === -1 ? line : line.slice(0, commentIdx)
  const tail = commentIdx === -1 ? '' : line.slice(commentIdx)
  return splitStatements(head)
    .map(closeOpenShapes)
    .join(';') + tail
}

/**
 * Kapanmamış düğüm etiketini kapatır (`B[Etiket` → `B[Etiket]`, `A[Etiket --> B` → `A[Etiket] --> B`).
 * Tahminî bir onarım olduğundan yalnızca kaynak çözümlenmiyorken denenmeli ve sonuç Mermaid
 * ayrıştırıcısıyla doğrulanmalıdır.
 */
export function closeUnclosedLabels(input: string): string {
  if (!isFlowchartLike(input)) return input
  const { frontmatter, processed } = mapFlowLines(input, closeFlowLine)
  return frontmatter + processed.join('\n')
}

function splitFrontmatter(input: string): { frontmatter: string; body: string } {
  const m = input.match(FRONTMATTER_RE)
  if (!m) return { frontmatter: '', body: input }
  return { frontmatter: m[0], body: input.slice(m[0].length) }
}
