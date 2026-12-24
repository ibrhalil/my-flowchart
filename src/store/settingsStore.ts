import { create } from 'zustand'
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware'

import type { AppTheme, DiagramLayout } from '../types/project'

export interface SettingsState {
  theme: AppTheme
  layout: DiagramLayout
  pngScale: number
  editorFontSize: number
  autoSaveEnabled: boolean
  autoSaveIdleMs: number

  setTheme: (t: AppTheme) => void
  setLayout: (l: DiagramLayout) => void
  setPngScale: (s: number) => void
  setEditorFontSize: (s: number) => void
  setAutoSaveEnabled: (e: boolean) => void
  setAutoSaveIdleMs: (ms: number) => void
  apply: (patch: Partial<SettingsPatch>) => void
  resetSettings: () => void
}

type SettingsPatch = Pick<
  SettingsState,
  'theme' | 'layout' | 'pngScale' | 'editorFontSize' | 'autoSaveEnabled' | 'autoSaveIdleMs'
>

export const DEFAULT_SETTINGS: SettingsPatch = {
  // Sistem temasına bakılmaz: herkes açık temayla başlar, koyu tema isteğe bağlıdır.
  theme: 'light',
  layout: 'elk',
  pngScale: 2,
  editorFontSize: 13,
  autoSaveEnabled: true,
  autoSaveIdleMs: 10000,
}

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

function mergeValidated(persisted: unknown, current: SettingsPatch): SettingsPatch {
  const p = (persisted ?? {}) as Partial<Record<keyof SettingsPatch, unknown>>
  const num = (v: unknown, min: number, max: number, fallback: number): number =>
    typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : fallback
  return {
    theme: p.theme === 'dark' || p.theme === 'light' ? p.theme : current.theme,
    layout: p.layout === 'elk' || p.layout === 'layered' ? p.layout : current.layout,
    pngScale: num(p.pngScale, 1, 4, current.pngScale),
    editorFontSize: num(p.editorFontSize, 10, 24, current.editorFontSize),
    autoSaveEnabled:
      typeof p.autoSaveEnabled === 'boolean' ? p.autoSaveEnabled : current.autoSaveEnabled,
    autoSaveIdleMs: num(p.autoSaveIdleMs, 1000, 300000, current.autoSaveIdleMs),
  }
}

export const SETTINGS_STORAGE_KEY = 'my-flowchart-settings'

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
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
      partialize: (s) => ({
        theme: s.theme,
        layout: s.layout,
        pngScale: s.pngScale,
        editorFontSize: s.editorFontSize,
        autoSaveEnabled: s.autoSaveEnabled,
        autoSaveIdleMs: s.autoSaveIdleMs,
      }),
    },
  ),
)
