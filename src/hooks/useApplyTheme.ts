import { useEffect } from 'react'

import type { AppTheme } from '../types/project'
import { useSettingsStore } from '../store/settingsStore'

export function applyTheme(theme: AppTheme): void {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
}

export function useApplyTheme(): void {
  const theme = useSettingsStore((s) => s.theme)
  useEffect(() => {
    applyTheme(theme)
  }, [theme])
}
