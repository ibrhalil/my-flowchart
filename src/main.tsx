import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { LanguageProvider } from './lib/i18n'
import { useSettingsStore } from './store/settingsStore'
import { applyTheme } from './hooks/useApplyTheme'

// İlk boyamadan önce: efekt içinde kalırsa koyu temada açık tema yanıp söner.
applyTheme(useSettingsStore.getState().theme)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <App />
   </LanguageProvider>
 </StrictMode>,
)
