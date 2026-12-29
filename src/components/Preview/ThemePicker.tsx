import { useEffect, useState } from 'react'
import { ChevronDown } from 'lucide-react'

import { useSettingsStore } from '../../store/settingsStore'
import {
  DIAGRAM_THEMES,
  isDarkDiagramTheme,
  type DiagramTheme,
  type Locale,
} from '../../types/project'
import { diagramSurface } from '../../services/exporters/files'
import {
  renderDiagram,
  toRenderConfig,
  type RenderConfig,
  type RenderSettings,
} from '../../services/mermaidRenderer'
import { useTranslation } from '../../lib/i18n'
import { Row } from '../Settings/controls'

/** Temalar arasındaki farkı gösteren küçük diyagram: stadyum, karar, iki sonuç ve ok etiketleri. */
const SAMPLE: Record<Locale, string> = {
  tr: `flowchart LR
    A([Başla]) --> B{Geçerli mi?}
    B -- evet --> C[Kaydet]
    B -- hayır --> D[Düzelt]`,
  en: `flowchart LR
    A([Start]) --> B{Valid?}
    B -- yes --> C[Save]
    B -- no --> D[Fix]`,
}

/** Önizlemelerin sabit ayarları: kullanıcı ayarlarından bağımsız olduğundan her tema bir kez çizilir; yerleşik motor eklenti yüklemez. */
const THUMBNAIL_SETTINGS: RenderSettings = {
  theme: 'light',
  diagramTheme: 'default',
  layout: 'layered',
  lineHops: 'arc',
  handDrawn: false,
  markdownLabels: false,
  math: false,
  iconPacks: '',
  fontFamily: '',
  asciiCharset: 'unicode',
  asciiMaxWidth: 0,
}

/** Anahtar: `dil:çözülen tema`; `auto` açık/koyu arayüz temasına göre çözüldüğünden ayrı çizilmez. */
const thumbnails = new Map<string, Promise<string | null>>()

/** SVG'yi kutuya sığdırır: sabit boyut ve en fazla genişlik kaldırılır, tema renkleri (CSS değişkenleri) kalır. */
function fitToBox(svg: string): string {
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
  const el = doc.documentElement
  el.removeAttribute('width')
  el.removeAttribute('height')
  const style = (el.getAttribute('style') ?? '').replace(/max-width\s*:[^;]*;?/g, '').trim()
  if (style) el.setAttribute('style', style)
  else el.removeAttribute('style')
  return new XMLSerializer().serializeToString(el)
}

function loadThumbnail(key: string, code: string, config: RenderConfig): Promise<string | null> {
  let pending = thumbnails.get(key)
  if (!pending) {
    pending = renderDiagram(code, config, 'svg')
      .then((out) => (out.format === 'svg' ? fitToBox(out.svg) : null))
      .catch(() => null)
    thumbnails.set(key, pending)
  }
  return pending
}

/** Tema önizlemesi; `className` kutunun boyutunu verir, çizilene kadar boş kutu durur. */
function Thumbnail({
  svg,
  dark,
  className,
}: {
  svg?: string
  dark: boolean
  className: string
}) {
  const fit = 'block overflow-hidden [&_svg]:block [&_svg]:h-full [&_svg]:w-full'
  return svg ? (
    <span
      aria-hidden
      className={`${fit} ${className}`}
      style={{ backgroundColor: diagramSurface(dark).background }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  ) : (
    <span aria-hidden className={`${fit} ${className} animate-pulse bg-bg-subtle`} />
  )
}

/**
 * Diyagram teması: seçili temanın önizlemesiyle açılan satır; liste her temayı aynı küçük diyagramla
 * canlı çizer. Çizimler tek tek istenir, araya giren önizleme çizimi sırasını beklemez.
 */
export function ThemePicker() {
  const { locale, t } = useTranslation()
  const appTheme = useSettingsStore((s) => s.theme)
  const diagramTheme = useSettingsStore((s) => s.diagramTheme)
  const apply = useSettingsStore((s) => s.apply)
  const [open, setOpen] = useState(false)
  const [previews, setPreviews] = useState<Partial<Record<DiagramTheme, string>>>({})

  useEffect(() => {
    let cancelled = false
    const code = SAMPLE[locale]
    const run = async () => {
      for (const value of DIAGRAM_THEMES) {
        const config = toRenderConfig({ ...THUMBNAIL_SETTINGS, theme: appTheme, diagramTheme: value })
        // `auto` açık/koyu arayüz temasına çözülür; aynı temayı gösteren seçenekle önizlemeyi paylaşır.
        const key = `${locale}:${config.theme}`
        const svg = await loadThumbnail(key, code, config)
        if (svg === null) thumbnails.delete(key)
        if (cancelled) return
        setPreviews((prev) => (prev[value] === svg ? prev : { ...prev, [value]: svg ?? '' }))
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [locale, appTheme])

  return (
    <div>
      <Row label={t('diagramPanel.themeLabel')} hint={t('settings.diagramThemeDesc')}>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-8 w-full items-center gap-2 rounded-lg border border-border bg-bg-surface px-2 text-xs font-medium text-text outline-none transition focus:border-primary sm:w-48"
        >
          <span className="h-5 w-8 shrink-0 rounded border border-border">
            <Thumbnail
              svg={previews[diagramTheme]}
              dark={isDarkDiagramTheme(diagramTheme, appTheme)}
              className="h-full w-full"
            />
          </span>
          <span className="min-w-0 flex-1 truncate text-left">
            {diagramTheme === 'auto' ? t('settings.diagramThemeAuto') : diagramTheme}
          </span>
          <ChevronDown
            size={14}
            aria-hidden
            className={`shrink-0 text-text-subtle transition ${open ? 'rotate-180' : ''}`}
          />
        </button>
      </Row>
      {open ? (
        <div className="px-4 pb-3">
          <div role="group" aria-label={t('settings.diagramTheme')} className="grid grid-cols-3 gap-2">
            {DIAGRAM_THEMES.map((value) => {
              const isActive = diagramTheme === value
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    apply({ diagramTheme: value })
                    setOpen(false)
                  }}
                  className={`overflow-hidden rounded-lg border text-left transition ${
                    isActive ? 'border-primary ring-1 ring-primary' : 'border-border hover:border-primary'
                  }`}
                >
                  <Thumbnail
                    svg={previews[value]}
                    dark={isDarkDiagramTheme(value, appTheme)}
                    className="h-12"
                  />
                  <span
                    className={`flex min-h-9 items-center bg-bg-surface px-2 py-1 text-2xs font-medium leading-tight ${
                      isActive ? 'text-primary' : 'text-text'
                    }`}
                  >
                    {value === 'auto' ? t('settings.diagramThemeAuto') : value}
                  </span>
                </button>
              )
            })}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-text-subtle">
            {t('diagramPanel.themePreviewHint')}
          </p>
        </div>
      ) : null}
    </div>
  )
}
