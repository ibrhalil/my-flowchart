import { X } from 'lucide-react'

import { useSettingsStore } from '../../store/settingsStore'
import { DIAGRAM_PRESETS, matchingPreset } from '../../data/diagramPresets'
import {
  ASCII_CHARSETS,
  DIAGRAM_THEMES,
  LINE_HOPS,
  type AsciiCharset,
  type DiagramLayout,
  type DiagramTheme,
  type LineHops,
} from '../../types/project'
import { useTranslation } from '../../lib/i18n'
import type { TranslationKey } from '../../lib/i18nRuntime'
import { IconButton } from '../ui/Button'
import { Row, Section, Segmented, SegmentedGroup, Select, TextInput, Toggle } from '../Settings/controls'

/** Metin görünümünün en fazla genişliği (karakter); 0 = sınırsız. */
const TEXT_WIDTHS = [0, 80, 120, 160]

const LAYOUT_LABELS: Record<DiagramLayout, TranslationKey> = {
  elk: 'settings.layoutElk',
  'elk.stress': 'settings.layoutElkStress',
  'elk.force': 'settings.layoutElkForce',
  'elk.mrtree': 'settings.layoutElkMrtree',
  layered: 'settings.layoutLayered',
  'tidy-tree': 'settings.layoutTidyTree',
  grid: 'settings.layoutGrid',
}

const LINE_HOP_LABELS: Record<LineHops, TranslationKey> = {
  arc: 'settings.lineHopsArc',
  gap: 'settings.lineHopsGap',
  off: 'settings.lineHopsOff',
}

const CHARSET_LABELS: Record<AsciiCharset, TranslationKey> = {
  unicode: 'settings.textCharsetUnicode',
  ascii: 'settings.textCharsetAscii',
}

/**
 * Diyagramın görünümünü değiştiren ayarlar; önizlemenin yanında açılır, bu yüzden her değişiklik
 * kapatıp açmadan görülür. Uygulama ayarları (arayüz teması, editör, dışa aktarım…) Ayarlar
 * penceresinde kalır.
 */
export function DiagramSettingsPanel({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  const apply = useSettingsStore((s) => s.apply)
  const diagramTheme = useSettingsStore((s) => s.diagramTheme)
  const layout = useSettingsStore((s) => s.layout)
  const lineHops = useSettingsStore((s) => s.lineHops)
  const handDrawn = useSettingsStore((s) => s.handDrawn)
  const markdownLabels = useSettingsStore((s) => s.markdownLabels)
  const math = useSettingsStore((s) => s.math)
  const iconPacks = useSettingsStore((s) => s.iconPacks)
  const fontFamily = useSettingsStore((s) => s.fontFamily)
  const asciiCharset = useSettingsStore((s) => s.asciiCharset)
  const asciiMaxWidth = useSettingsStore((s) => s.asciiMaxWidth)
  const active = matchingPreset({ diagramTheme, layout, lineHops, handDrawn })

  return (
    <aside
      aria-label={t('diagramPanel.title')}
      className="absolute inset-y-0 right-0 z-20 flex w-[88%] max-w-xs flex-col border-l border-border bg-bg-surface shadow-xl md:static md:z-auto md:w-80 md:max-w-none md:shadow-none"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-2">
        <h2 className="text-sm font-semibold text-text">{t('diagramPanel.title')}</h2>
        <IconButton label={t('common.close')} onClick={onClose} side="left">
          <X />
        </IconButton>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
        <section>
          <h3 className="section-label mb-2">{t('presets.title')}</h3>
          <div className="grid grid-cols-3 gap-2">
            {DIAGRAM_PRESETS.map((preset) => {
              const isActive = active?.id === preset.id
              const name = t(`presets.${preset.id}`)
              const desc = t(`presets.${preset.id}Desc`)
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isActive}
                  title={desc}
                  onClick={() => apply(preset.settings)}
                  className={`flex flex-col items-center gap-1.5 rounded-lg border px-1 py-2 text-center transition ${
                    isActive
                      ? 'border-primary bg-primary-soft'
                      : 'border-border bg-bg-surface hover:border-primary'
                  }`}
                >
                  <svg viewBox="0 0 44 28" className="h-7 w-11" aria-hidden>
                    <rect
                      x="2"
                      y="7"
                      width="20"
                      height="14"
                      rx="4"
                      fill={preset.swatch.fill}
                      stroke={preset.swatch.stroke}
                      strokeWidth="1.6"
                      strokeDasharray={preset.swatch.sketch ? '2.5 1.8' : undefined}
                    />
                    <path
                      d="M33 3 41 14 33 25 25 14z"
                      fill="none"
                      stroke={preset.swatch.stroke}
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                      strokeDasharray={preset.swatch.sketch ? '2.5 1.8' : undefined}
                    />
                  </svg>
                  <span
                    className={`text-xs font-medium ${isActive ? 'text-primary' : 'text-text'}`}
                  >
                    {name}
                  </span>
                </button>
              )
            })}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-text-subtle">{t('presets.desc')}</p>
        </section>

        <Section title={t('settings.appearance')}>
          <Row label={t('settings.diagramTheme')} description={t('settings.diagramThemeDesc')} stacked>
            <Select<DiagramTheme>
              ariaLabel={t('settings.diagramTheme')}
              value={diagramTheme}
              options={DIAGRAM_THEMES.map(
                (value): [DiagramTheme, string] => [
                  value,
                  value === 'auto' ? t('settings.diagramThemeAuto') : value,
                ],
              )}
              onChange={(value) => apply({ diagramTheme: value })}
            />
          </Row>
          <Row label={t('settings.lineHops')} description={t('settings.lineHopsDesc')} stacked>
            <SegmentedGroup>
              {LINE_HOPS.map((value) => (
                <Segmented
                  key={value}
                  active={lineHops === value}
                  onClick={() => apply({ lineHops: value })}
                >
                  {t(LINE_HOP_LABELS[value])}
                </Segmented>
              ))}
            </SegmentedGroup>
          </Row>
          <Row label={t('settings.handDrawn')} description={t('settings.handDrawnDesc')} stacked>
            <Toggle
              checked={handDrawn}
              onChange={(value) => apply({ handDrawn: value })}
              label={handDrawn ? t('settings.on') : t('settings.off')}
              ariaLabel={t('settings.handDrawn')}
            />
          </Row>
          <Row
            label={t('settings.markdownLabels')}
            description={t('settings.markdownLabelsDesc')}
            stacked
          >
            <Toggle
              checked={markdownLabels}
              onChange={(value) => apply({ markdownLabels: value })}
              label={markdownLabels ? t('settings.on') : t('settings.off')}
              ariaLabel={t('settings.markdownLabels')}
            />
          </Row>
          <Row label={t('settings.math')} description={t('settings.mathDesc')} stacked>
            <Toggle
              checked={math}
              onChange={(value) => apply({ math: value })}
              label={math ? t('settings.on') : t('settings.off')}
              ariaLabel={t('settings.math')}
            />
          </Row>
          <Row label={t('settings.iconPacks')} description={t('settings.iconPacksDesc')} stacked>
            <TextInput
              ariaLabel={t('settings.iconPacks')}
              value={iconPacks}
              onChange={(value) => apply({ iconPacks: value })}
              placeholder={t('settings.iconPacksPlaceholder')}
            />
          </Row>
          <Row label={t('settings.fontFamily')} description={t('settings.fontFamilyDesc')} stacked>
            <TextInput
              ariaLabel={t('settings.fontFamily')}
              value={fontFamily}
              onChange={(value) => apply({ fontFamily: value })}
              placeholder={t('settings.fontFamilyPlaceholder')}
            />
          </Row>
        </Section>

        <Section title={t('diagramPanel.layoutSection')}>
          <Row label={t('settings.layout')} description={t('settings.layoutDesc')} stacked>
            <Select
              ariaLabel={t('settings.layout')}
              value={layout}
              options={(Object.keys(LAYOUT_LABELS) as DiagramLayout[]).map(
                (value): [DiagramLayout, string] => [value, t(LAYOUT_LABELS[value])],
              )}
              onChange={(value) => apply({ layout: value })}
            />
          </Row>
        </Section>

        <Section title={t('diagramPanel.textSection')}>
          <Row label={t('settings.textCharset')} description={t('settings.textCharsetDesc')} stacked>
            <SegmentedGroup>
              {ASCII_CHARSETS.map((value) => (
                <Segmented
                  key={value}
                  active={asciiCharset === value}
                  onClick={() => apply({ asciiCharset: value })}
                >
                  {t(CHARSET_LABELS[value])}
                </Segmented>
              ))}
            </SegmentedGroup>
          </Row>
          <Row label={t('settings.textWidth')} description={t('settings.textWidthDesc')} stacked>
            <SegmentedGroup>
              {TEXT_WIDTHS.map((value) => (
                <Segmented
                  key={value}
                  active={asciiMaxWidth === value}
                  onClick={() => apply({ asciiMaxWidth: value })}
                >
                  {value === 0 ? t('settings.textWidthAuto') : value}
                </Segmented>
              ))}
            </SegmentedGroup>
          </Row>
        </Section>
      </div>
    </aside>
  )
}
