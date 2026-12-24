import type { ProjectFile } from '../../types/project'

export const DRAFT_KEY = 'mermaid-studio:draft:v1'

export function loadDraft(): Partial<ProjectFile> | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object' && typeof parsed.code === 'string') {
      return parsed as Partial<ProjectFile>
    }
    return null
  } catch {
    return null
  }
}

export function readRawDraft(): string | null {
  try {
    return localStorage.getItem(DRAFT_KEY)
  } catch {
    return null
  }
}

/** Taslağı yazar; depoya yazılan ham metni, yazılamazsa null döner. */
export function saveDraft(
  project: Pick<ProjectFile, 'title' | 'description' | 'code' | 'updatedAt'>,
): string | null {
  try {
    const raw = JSON.stringify({
      title: project.title,
      description: project.description,
      code: project.code,
      updatedAt: project.updatedAt,
    })
    localStorage.setItem(DRAFT_KEY, raw)
    return raw
  } catch {
    return null
  }
}
