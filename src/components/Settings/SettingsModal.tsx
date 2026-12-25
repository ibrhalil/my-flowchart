import { Moon, Sun, RotateCcw, Trash2 } from 'lucide-react'
import { useState } from 'react'

import { useSettingsStore, DEFAULT_SETTINGS } from '../../store/settingsStore'
import { eraseAllData, useDiagramStore } from '../../store/diagramStore'
import { APP_INFO } from '../../lib/appInfo'
import { useTranslation } from '../../lib/i18n'
import { Modal } from '../Layout/Modal'
import { Button } from '../ui/Button'
import { Row, Section, Segmented, SegmentedGroup, Toggle } from './controls'

interface SettingsModalProps {
  open: boolean
  onClose: () => void
  onOpenAbout: () => void
}

const PNG_SCALES = [1, 2, 3, 4]
const FONT_SIZES = [12, 13, 14, 16]
const IDLE_OPTIONS = [5000, 10000, 30000]

/**
 * Uygulama ayarları. Diyagramın görünümünü değiştiren ayarlar burada değil: önizlemenin yanında
 * açılan paneldedir (`DiagramSettingsPanel`), böylece her değişiklik görülerek yapılır.
 */
export function SettingsModal({ open, onClose, onOpenAbout }: SettingsModalProps) {
  const theme = useSettingsStore((s) => s.theme)
  const setTheme = useSettingsStore((s) => s.setTheme)
  const pngScale = useSettingsStore((s) => s.pngScale)
  const setPngScale = useSettingsStore((s) => s.setPngScale)
  const editorFontSize = useSettingsStore((s) => s.editorFontSize)
  const setEditorFontSize = useSettingsStore((s) => s.setEditorFontSize)
  const autoSaveEnabled = useSettingsStore((s) => s.autoSaveEnabled)
  const setAutoSaveEnabled = useSettingsStore((s) => s.setAutoSaveEnabled)
  const autoSaveIdleMs = useSettingsStore((s) => s.autoSaveIdleMs)
  const setAutoSaveIdleMs = useSettingsStore((s) => s.setAutoSaveIdleMs)
  const resetSettings = useSettingsStore((s) => s.resetSettings)
  const setDiagramPanelOpen = useSettingsStore((s) => s.setDiagramPanelOpen)
  const setToast = useDiagramStore((s) => s.setToast)
  const { locale, setLocale, dict, t } = useTranslation()
  const [confirmingErase, setConfirmingErase] = useState(false)

  const close = () => {
    setConfirmingErase(false)
    onClose()
  }

  const handleErase = () => {
    if (eraseAllData()) {
      window.location.reload()
      return
    }
    setToast(t('toasts.eraseFailed'))
    setConfirmingErase(false)
  }

  const handleReset = () => {
    resetSettings()
    setToast(t('settings.toastReset'))
  }

  const openDiagramPanel = () => {
    close()
    setDiagramPanelOpen(true)
  }

  return (
    <Modal open={open} onClose={close} title={t('settings.title')} widthClass="max-w-xl">
      <div className="space-y-6 p-5">
        <Section title={t('settings.appearance')}>
          <Row label={t('settings.theme')} description={t('settings.themeDesc')}>
            <SegmentedGroup>
              <Segmented active={theme === 'light'} onClick={() => setTheme('light')}>
                <Sun size={13} aria-hidden />
                {t('settings.light')}
              </Segmented>
              <Segmented active={theme === 'dark'} onClick={() => setTheme('dark')}>
                <Moon size={13} aria-hidden />
                {t('settings.dark')}
              </Segmented>
            </SegmentedGroup>
          </Row>
          <Row label={t('diagramPanel.pointerLabel')} description={t('diagramPanel.pointerDesc')}>
            <Button onClick={openDiagramPanel}>{t('diagramPanel.openFromSettings')}</Button>
          </Row>
          <Row label={t('settings.language')} description={t('settings.languageDesc')}>
            <SegmentedGroup>
              <Segmented active={locale === 'tr'} onClick={() => setLocale('tr')}>
                {t('language.tr')}
              </Segmented>
              <Segmented active={locale === 'en'} onClick={() => setLocale('en')}>
                {t('language.en')}
              </Segmented>
            </SegmentedGroup>
          </Row>
        </Section>

        <Section title={t('settings.editor')}>
          <Row label={t('settings.editorFontSize')} description={t('settings.editorFontSizeDesc')}>
            <SegmentedGroup>
              {FONT_SIZES.map((s) => (
                <Segmented key={s} active={editorFontSize === s} onClick={() => setEditorFontSize(s)}>
                  {s} px
                </Segmented>
              ))}
            </SegmentedGroup>
          </Row>
        </Section>

        <Section title={t('settings.output')}>
          <Row label={t('settings.pngResolution')} description={t('settings.pngResolutionDesc')}>
            <SegmentedGroup>
              {PNG_SCALES.map((s) => (
                <Segmented key={s} active={pngScale === s} onClick={() => setPngScale(s)}>
                  ×{s}
                </Segmented>
              ))}
            </SegmentedGroup>
          </Row>
        </Section>

        <Section title={t('settings.autoSave')}>
          <Row label={t('settings.autoSave')} description={t('settings.autoSaveDesc')}>
            <Toggle
              checked={autoSaveEnabled}
              onChange={setAutoSaveEnabled}
              label={autoSaveEnabled ? t('settings.on') : t('settings.off')}
              ariaLabel={t('settings.autoSave')}
            />
          </Row>
          <Row
            label={t('settings.idleTimeout')}
            description={t('settings.idleTimeoutDesc')}
            muted={!autoSaveEnabled}
          >
            <SegmentedGroup>
              {IDLE_OPTIONS.map((value) => (
                <Segmented
                  key={value}
                  active={autoSaveIdleMs === value}
                  onClick={() => setAutoSaveIdleMs(value)}
                  disabled={!autoSaveEnabled}
                >
                  {dict.settings.idleOptions[String(value) as keyof typeof dict.settings.idleOptions]}
                </Segmented>
              ))}
            </SegmentedGroup>
          </Row>
        </Section>

        <Section title={t('settings.data')}>
          <Row
            label={confirmingErase ? t('settings.eraseConfirmTitle') : t('settings.dataLabel')}
            description={confirmingErase ? t('settings.eraseConfirm') : t('settings.dataDesc')}
          >
            {confirmingErase ? (
              <div className="flex gap-2">
                <Button variant="danger-soft" onClick={handleErase}>
                  {t('settings.eraseYes')}
                </Button>
                <Button onClick={() => setConfirmingErase(false)}>{t('settings.eraseCancel')}</Button>
              </div>
            ) : (
              <Button variant="danger-soft" onClick={() => setConfirmingErase(true)}>
                <Trash2 size={13} aria-hidden />
                {t('settings.eraseButton')}
              </Button>
            )}
          </Row>
        </Section>

        <Section title={t('about.title')}>
          <Row
            label={t('about.version')}
            description={`v${APP_INFO.version}${APP_INFO.commit ? ` · ${APP_INFO.commit}` : ''}`}
          >
            <Button onClick={onOpenAbout}>{t('settings.aboutDetails')}</Button>
          </Row>
        </Section>
      </div>

      <div className="sticky bottom-0 flex flex-col gap-2 border-t border-border bg-bg-surface px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <p className="text-xs text-text-subtle">
          {t('settings.resetDescription', {
            theme: DEFAULT_SETTINGS.theme === 'dark' ? t('settings.dark') : t('settings.light'),
            fontSize: DEFAULT_SETTINGS.editorFontSize,
            pngScale: DEFAULT_SETTINGS.pngScale,
          })}
        </p>
        <Button variant="ghost" onClick={handleReset} className="shrink-0 self-start sm:self-auto">
          <RotateCcw size={13} aria-hidden />
          {t('settings.resetButton')}
        </Button>
      </div>
    </Modal>
  )
}
