import { saveAs } from 'file-saver'

import type { ProjectFile } from '../../types/project'
import { rt } from '../../lib/i18nRuntime'
import { withLeadingDescription } from '../importers/mmdHeader'

const slugify = (s: string): string =>
  s
    // 'tr' yerel ayarı: İ -> i, I -> ı (varsayılan toLowerCase "i̇" üretir).
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'diagram'

const baseName = (p: ProjectFile): string => slugify(p.title)

/** Önizleme kartının `p-6` iç boşluğu; PNG de aynı boşluğu alır. */
const PNG_PADDING = 24

/** Diyagramın çizildiği kart zemini: koyu diyagram temaları koyu, diğerleri beyaz zemin ister. */
const DIAGRAM_SURFACE = {
  light: { background: '#ffffff', color: '#1a1f2e' },
  dark: { background: '#2d1b45', color: '#f4f0fa' },
} as const

export type DiagramSurface = (typeof DIAGRAM_SURFACE)[keyof typeof DIAGRAM_SURFACE]

export function diagramSurface(darkDiagram: boolean): DiagramSurface {
  return darkDiagram ? DIAGRAM_SURFACE.dark : DIAGRAM_SURFACE.light
}

const isAbsoluteSize = (v: string | null): boolean => {
  if (!v) return false
  const n = parseFloat(v)
  return Number.isFinite(n) && n > 0 && !v.trim().endsWith('%')
}

/**
 * Mermaid `useMaxWidth` açık türlerde `width="100%"` üretir; <img> doğru naturalWidth/Height
 * alsın diye mutlak olmayan boyutlar viewBox'tan türetilir.
 */
function ensureSvgSize(svg: string): string {
  try {
    const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
    const el = doc.documentElement
    const hasW = isAbsoluteSize(el.getAttribute('width'))
    const hasH = isAbsoluteSize(el.getAttribute('height'))
    if (hasW && hasH) return svg
    const vb = (el.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number)
    if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) {
      if (!hasW) el.setAttribute('width', String(vb[2]))
      if (!hasH) el.setAttribute('height', String(vb[3]))
      return new XMLSerializer().serializeToString(el)
    }
    return svg
  } catch {
    return svg
  }
}

export function exportMmd(project: ProjectFile): void {
  const blob = new Blob([withLeadingDescription(project.code, project.description)], {
    type: 'text/plain;charset=utf-8',
  })
  saveAs(blob, `${baseName(project)}.mmd`)
}

export function exportJson(project: ProjectFile): void {
  const payload = {
    schema: 'mermaid-studio/project@1',
    exportedAt: new Date().toISOString(),
    project,
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  })
  saveAs(blob, `${baseName(project)}.json`)
}

export function exportMarkdown(project: ProjectFile): void {
  const fmLines = [
    '---',
    `title: ${JSON.stringify(project.title)}`,
    project.description ? `description: ${JSON.stringify(project.description)}` : null,
    `theme: ${project.theme}`,
    `updated_at: ${new Date(project.updatedAt).toISOString()}`,
    '---',
    '',
  ].filter((line): line is string => line !== null)

  const bodyLines = [
    `# ${project.title}`,
    '',
    project.description ? project.description : null,
    project.description ? '' : null,
    '```mermaid',
    project.code,
    '```',
    '',
  ].filter((line): line is string => line !== null)

  const blob = new Blob([`${fmLines.join('\n')}\n${bodyLines.join('\n')}`], {
    type: 'text/markdown;charset=utf-8',
  })
  saveAs(blob, `${baseName(project)}.md`)
}

export function exportSvg(svg: string, project: ProjectFile): void {
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
  saveAs(blob, `${baseName(project)}.svg`)
}

/** Metin (ASCII) çıktı; Mermaid satır sonlarını `\n` verir, dosya LF ile yazılır. */
export function exportText(text: string, project: ProjectFile): void {
  const blob = new Blob([text.endsWith('\n') ? text : `${text}\n`], {
    type: 'text/plain;charset=utf-8',
  })
  saveAs(blob, `${baseName(project)}.txt`)
}

export async function exportPng(
  svg: string,
  project: ProjectFile,
  scale = project.pngScale ?? 2,
  background: string = diagramSurface(project.theme === 'dark').background,
): Promise<void> {
  const sized = ensureSvgSize(svg)
  const svgBlob = new Blob([sized], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(svgBlob)

  try {
    const img = new Image()
    img.crossOrigin = 'anonymous'

    const natural = await new Promise<{ w: number; h: number }>((resolve, reject) => {
      img.onload = () => resolve({ w: img.naturalWidth || 0, h: img.naturalHeight || 0 })
      img.onerror = () => reject(new Error(rt('preview.svgToImageError')))
      img.src = url
    })

    if (!natural.w || !natural.h) {
      throw new Error(rt('preview.svgSizeError'))
    }

    const pad = PNG_PADDING * scale
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(natural.w * scale + 2 * pad))
    canvas.height = Math.max(1, Math.round(natural.h * scale + 2 * pad))
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error(rt('preview.canvasContextError'))

    ctx.fillStyle = background
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, pad, pad, natural.w * scale, natural.h * scale)

    await new Promise<void>((resolve, reject) => {
      canvas.toBlob((b) => {
        if (b) {
          saveAs(b, `${baseName(project)}.png`)
          resolve()
        } else {
          reject(new Error(rt('preview.pngError')))
        }
      }, 'image/png')
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}
