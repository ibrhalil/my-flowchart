import { create } from 'zustand'
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware'

import {
  ASCII_CHARSETS,
  DIAGRAM_LAYOUTS,
  DIAGRAM_THEMES,
  LINE_HOPS,
  PREVIEW_FORMATS,
  type AppTheme,
  type AsciiCharset,
  type DiagramLayout,
  type DiagramTheme,
  type LineHops,
  type PreviewFormat,
} from '../types/project'

/** Kalıcı olarak saklanan ayarlar. */
export interface SettingsData {
  theme: AppTheme
  layout: DiagramLayout
  /** Diyagramın renkleri; `auto` arayüz temasını izler */
  diagramTheme: DiagramTheme
  lineHops: LineHops
  handDrawn: boolean
  markdownLabels: boolean
  math: boolean
  /** Boşlukla ayrılmış Iconify paketleri: `fa mdi` ya da `mdi=https://…` */
  iconPacks: string
  /** CSS `font-family`; boşsa Mermaid varsayılanı */
  fontFamily: string
  asciiCharset: AsciiCharset
  /** Metin görünümünün en fazla genişliği (karakter); 0 = sınırsız */
  asciiMaxWidth: number
  previewFormat: PreviewFormat
  pngScale: number
  editorFontSize: number
  autoSaveEnabled: boolean
  autoSaveIdleMs: number
}

export type SettingKey = keyof SettingsData
export type SettingsPatch = Partial<SettingsData>

export interface SettingsState extends SettingsData {
  /** Diyagram görünümü paneli açık mı? Arayüz durumu: saklanmaz. */
  diagramPanelOpen: boolean
  setDiagramPanelOpen: (open: boolean) => void
  setTheme: (t: AppTheme) => void
  setLayout: (l: DiagramLayout) => void
  setPngScale: (s: number) => void
  setEditorFontSize: (s: number) => void
  setAutoSaveEnabled: (e: boolean) => void
  setAutoSaveIdleMs: (ms: number) => void
  apply: (patch: SettingsPatch) => void
  resetSettings: () => void
}

export const DEFAULT_SETTINGS: SettingsData = {
  // Sistem temasına bakılmaz: herkes açık temayla başlar, koyu tema isteğe bağlıdır.
  theme: 'light',
  layout: 'elk',
  diagramTheme: 'auto',
  lineHops: 'arc',
  handDrawn: false,
  markdownLabels: false,
  math: false,
  iconPacks: '',
  fontFamily: '',
  asciiCharset: 'unicode',
  asciiMaxWidth: 0,
  previewFormat: 'svg',
  pngScale: 2,
  editorFontSize: 13,
  autoSaveEnabled: true,
  autoSaveIdleMs: 10000,
}

const SETTING_KEYS = Object.keys(DEFAULT_SETTINGS) as SettingKey[]

const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name)
    } catch {
      return null
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value)
    } catch {
      // yazılamadı — bellek içi durum geçerli kalır
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name)
    } catch {
    }
  },
}

/** Depodan okunan değerler tip ve aralık bakımından doğrulanır; bozuk olanlar varsayılana döner. */
function mergeValidated(persisted: unknown, current: SettingsData): SettingsData {
  const p = (persisted ?? {}) as Partial<Record<SettingKey, unknown>>
  const num = (v: unknown, min: number, max: number, fallback: number): number =>
    typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : fallback
  const oneOf = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
    typeof v === 'string' && (allowed as readonly string[]).includes(v) ? (v as T) : fallback
  const bool = (v: unknown, fallback: boolean): boolean => (typeof v === 'boolean' ? v : fallback)
  const text = (v: unknown, fallback: string, max: number): string =>
    typeof v === 'string' ? v.slice(0, max) : fallback
  return {
    theme: p.theme === 'dark' || p.theme === 'light' ? p.theme : current.theme,
    layout: oneOf(p.layout, DIAGRAM_LAYOUTS, current.layout),
    diagramTheme: oneOf(p.diagramTheme, DIAGRAM_THEMES, current.diagramTheme),
    lineHops: oneOf(p.lineHops, LINE_HOPS, current.lineHops),
    handDrawn: bool(p.handDrawn, current.handDrawn),
    markdownLabels: bool(p.markdownLabels, current.markdownLabels),
    math: bool(p.math, current.math),
    iconPacks: text(p.iconPacks, current.iconPacks, 1000),
    fontFamily: text(p.fontFamily, current.fontFamily, 200),
    asciiCharset: oneOf(p.asciiCharset, ASCII_CHARSETS, current.asciiCharset),
    asciiMaxWidth: num(p.asciiMaxWidth, 0, 400, current.asciiMaxWidth),
    previewFormat: oneOf(p.previewFormat, PREVIEW_FORMATS, current.previewFormat),
    pngScale: num(p.pngScale, 1, 4, current.pngScale),
    editorFontSize: num(p.editorFontSize, 10, 24, current.editorFontSize),
    autoSaveEnabled:
      typeof p.autoSaveEnabled === 'boolean' ? p.autoSaveEnabled : current.autoSaveEnabled,
    autoSaveIdleMs: num(p.autoSaveIdleMs, 1000, 300000, current.autoSaveIdleMs),
  }
}

export const SETTINGS_STORAGE_KEY = 'my-flowchart-settings'

const partialize = (s: SettingsState): SettingsData => {
  const out = {} as Record<SettingKey, unknown>
  for (const key of SETTING_KEYS) out[key] = s[key]
  return out as SettingsData
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      diagramPanelOpen: false,
      setDiagramPanelOpen: (diagramPanelOpen) => set({ diagramPanelOpen }),
      setTheme: (theme) => set({ theme }),
      setLayout: (layout) => set({ layout }),
      setPngScale: (pngScale) => set({ pngScale }),
      setEditorFontSize: (editorFontSize) => set({ editorFontSize }),
      setAutoSaveEnabled: (autoSaveEnabled) => set({ autoSaveEnabled }),
      setAutoSaveIdleMs: (autoSaveIdleMs) => set({ autoSaveIdleMs }),
      apply: (patch) => set(patch),
      resetSettings: () => set({ ...DEFAULT_SETTINGS }),
    }),
    {
      name: SETTINGS_STORAGE_KEY,
      storage: createJSONStorage(() => safeLocalStorage),
      merge: (persisted, current) => ({
        ...current,
        ...mergeValidated(persisted, current),
      }),
      partialize,
    },
  ),
)
