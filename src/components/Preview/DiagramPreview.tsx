import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Download,
  FileUp,
  Maximize,
  Minimize,
  ZoomIn,
  ZoomOut,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Frame,
  HardDriveDownload,
  HardDrive,
  Share2,
  Copy,
  ListTree,
  SlidersHorizontal,
  Terminal,
  Text as TextIcon,
  Waypoints,
} from 'lucide-react'

import { useDiagramStore } from '../../store/diagramStore'
import { useSettingsStore } from '../../store/settingsStore'
import { isDarkDiagramTheme, type PreviewFormat } from '../../types/project'
import { useUiStore } from '../../store/uiStore'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useShareUrl } from '../../hooks/useShareUrl'
import {
  getSyntaxTree,
  renderDiagram,
  parseError,
  toRenderConfig,
  type RenderConfig,
  type RenderOutput,
  type RenderWarning,
  type SyntaxTree,
  type SyntaxTreeNode,
} from '../../services/mermaidRenderer'
import {
  diagramSurface,
  exportPng,
  exportSvg,
  exportMmd,
  exportJson,
  exportMarkdown,
  exportText,
} from '../../services/exporters/files'
import { importFromFile } from '../../services/importers/fileReader'
import { LONG_LINK_THRESHOLD, deliverShareLink, encodeShare } from '../../services/share/shareLink'
import { useTranslation } from '../../lib/i18n'
import type { TranslationKey } from '../../lib/i18nRuntime'
import { IconButton, Button } from '../ui/Button'
import { MenuItem } from '../ui/MenuItem'
import { Tooltip } from '../Layout/Tooltip'
import { suppressTooltipFocusOpen } from '../Layout/tooltipFocus'
import { DiagramSettingsPanel } from './DiagramSettingsPanel'
import { SyntaxTreeView } from './SyntaxTreeView'

const MIN_ZOOM = 0.1
const MAX_ZOOM = 10
// p-8 (32px) + p-6 (24px) her iki yanda -> toplam iç boşluk
const FIT_PAD = 56
const FIT_REFIT_THRESHOLD = 0.15
// Önizleme kartının iç boşluğu (`p-6`); kart boyutu içerik + iki katı bu değer.
const CARD_PAD = 24
/** Metin görünümü kartı bir terminal penceresi gibi: koyu zemin, başlık satırı, boşluksuz. */
const TEXT_SURFACE = { background: '#1f2630', color: '#e8eaed', muted: '#94a3b8' }

interface Size {
  width: number
  height: number
}

interface TreeResult extends SyntaxTree {
  format: 'tree'
}

type ViewFormat = RenderOutput['format'] | 'tree'

/** Önizleme biçimi → sonucun `format` alanı (metin görünümü ASCII çıktıyı gösterir). */
const VIEW_FORMAT: Record<PreviewFormat, ViewFormat> = { svg: 'svg', text: 'ascii', tree: 'tree' }

/**
 * Bir çizimin sonucu; `code` ve `config`, sonucun hâlâ geçerli kaynak ve ayarlarla eşleştiğini
 * ölçer, `seq` ise her sonucu benzersiz yapar (ağaç görünümü bunu anahtar olarak kullanır).
 */
type RenderResult = (RenderOutput | TreeResult) & { code: string; config: RenderConfig; seq: number }

let renderSeq = 0
const nextSeq = (): number => (renderSeq += 1)

/**
 * Kullanıcıya gösterilecek uyarılar. Metin çıktısı her zaman `layered` ile dizildiğinden seçilen
 * yerleşimin düşürülmesi beklenir; yalnız onlar gizlenir.
 */
function notableWarnings(out: RenderResult | null): RenderWarning[] {
  if (!out || out.format === 'tree') return []
  return out.warnings.filter(
    (w) => !(out.format === 'ascii' && w.code === 'ASCII_DROPPED' && w.feature === 'layout'),
  )
}

function getSvgNaturalSize(svgString: string): Size | null {
  try {
    const doc = new DOMParser().parseFromString(svgString, 'image/svg+xml')
    const el = doc.documentElement
    const wRaw = (el.getAttribute('width') ?? '').trim()
    const hRaw = (el.getAttribute('height') ?? '').trim()
    const w = parseFloat(wRaw)
    const h = parseFloat(hRaw)
    const isAbs = (v: number, raw: string) => isFinite(v) && v > 0 && !raw.endsWith('%')
    if (isAbs(w, wRaw) && isAbs(h, hRaw)) {
      return { width: w, height: h }
    }
    const vb = el.getAttribute('viewBox')
    if (vb) {
      const parts = vb.split(/[\s,]+/).map(Number)
      if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
        return { width: parts[2], height: parts[3] }
      }
    }
    return null
  } catch {
    return null
  }
}

export function DiagramPreview() {
  const code = useDiagramStore((s) => s.code)
  const title = useDiagramStore((s) => s.title)
  const description = useDiagramStore((s) => s.description)
  const updatedAt = useDiagramStore((s) => s.updatedAt)
  const draftState = useDiagramStore((s) => s.draftState)
  const loadProject = useDiagramStore((s) => s.loadProject)
  const setToast = useDiagramStore((s) => s.setToast)

  const theme = useSettingsStore((s) => s.theme)
  const layout = useSettingsStore((s) => s.layout)
  const pngScale = useSettingsStore((s) => s.pngScale)
  const diagramTheme = useSettingsStore((s) => s.diagramTheme)
  const lineHops = useSettingsStore((s) => s.lineHops)
  const handDrawn = useSettingsStore((s) => s.handDrawn)
  const markdownLabels = useSettingsStore((s) => s.markdownLabels)
  const math = useSettingsStore((s) => s.math)
  const iconPacks = useSettingsStore((s) => s.iconPacks)
  const fontFamily = useSettingsStore((s) => s.fontFamily)
  const asciiCharset = useSettingsStore((s) => s.asciiCharset)
  const asciiMaxWidth = useSettingsStore((s) => s.asciiMaxWidth)
  const view = useSettingsStore((s) => s.previewFormat)
  const applySettings = useSettingsStore((s) => s.apply)
  const panelOpen = useSettingsStore((s) => s.diagramPanelOpen)
  const setPanelOpen = useSettingsStore((s) => s.setDiagramPanelOpen)
  const revealSource = useUiStore((s) => s.revealSource)
  const { t } = useTranslation()

  const debouncedCode = useDebouncedValue(code, 250)

  const [render, setRender] = useState<RenderResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [rendering, setRendering] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  // Metin görünümünde başlık + metin bloğunun ölçülen boyutu; SVG boyutu dosyanın kendisinden okunur.
  const [textSize, setTextSize] = useState<Size | null>(null)

  const containerRef = useRef<HTMLDivElement | null>(null)
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const textRef = useRef<HTMLDivElement | null>(null)
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map())
  const pinchRef = useRef<{ startDist: number; startZoom: number } | null>(null)
  const prevFitSizeRef = useRef<{ w: number; h: number } | null>(null)
  // Kullanıcı zoom/pan'e dokunmadıkça görünüm pencereye otomatik sığdırılır.
  const autoFitRef = useRef(true)

  const config = useMemo(
    () =>
      toRenderConfig({
        theme,
        diagramTheme,
        layout,
        lineHops,
        handDrawn,
        markdownLabels,
        math,
        iconPacks,
        fontFamily,
        asciiCharset,
        asciiMaxWidth,
      }),
    [
      theme,
      diagramTheme,
      layout,
      lineHops,
      handDrawn,
      markdownLabels,
      math,
      iconPacks,
      fontFamily,
      asciiCharset,
      asciiMaxWidth,
    ],
  )

  // Koyu diyagram temaları koyu zemin ister; kart zemini arayüz temasından değil diyagram temasından türer.
  const surface = useMemo(() => diagramSurface(isDarkDiagramTheme(diagramTheme, theme)), [diagramTheme, theme])

  const project = useMemo(
    () => ({
      title,
      description,
      code,
      theme,
      pngScale,
      updatedAt,
    }),
    [title, description, code, theme, pngScale, updatedAt],
  )

  const format = VIEW_FORMAT[view]

  useEffect(() => {
    let cancelled = false
    if (!debouncedCode.trim()) {
      setRender(null)
      setError(null)
      setRendering(false)
      return
    }
    setRendering(true)
    const controller = new AbortController()
    const done = { code: debouncedCode, config, seq: nextSeq() }
    const draw =
      format === 'tree'
        ? getSyntaxTree(debouncedCode, config, controller.signal).then(
            (tree): RenderResult => ({ ...tree, format: 'tree', ...done }),
          )
        : renderDiagram(debouncedCode, config, format, controller.signal).then(
            (out): RenderResult => ({ ...out, ...done }),
          )
    draw
      .then((result) => {
        if (cancelled) return
        setRender(result)
        setError(null)
      })
      .catch((err) => {
        if (cancelled) return
        console.error('Mermaid diagram rendering failed:', err)
        // Son geçerli diyagram kalır: geçici söz dizimi hataları görünümü sıfırlamasın.
        setError(parseError(err))
      })
      .finally(() => {
        if (!cancelled) setRendering(false)
      })
    return () => {
      cancelled = true
      controller.abort()
    }
  }, [debouncedCode, config, format])

  // Görünüm değişince eski biçimdeki çizim yeni sonuç gelene kadar gösterilmez.
  const visibleRender = render && render.format === format ? render : null
  // Dışa aktarım, çizim mevcut kaynak ve ayarlarla eşleşiyorsa güvenli.
  const isFresh = visibleRender !== null && visibleRender.code === code && visibleRender.config === config
  const imagesFresh = visibleRender?.format === 'svg' && isFresh
  const textFresh = visibleRender?.format === 'ascii' && isFresh
  // Ağaç görünümünde kart yok: yakınlaştırma kapalı, içerik kendi kaydırma alanında akar.
  const isTree = view === 'tree'
  const panelShown = panelOpen && view === 'svg'

  const clampZoom = useCallback((z: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z)), [])
  const svgSize = useMemo(
    () => (visibleRender?.format === 'svg' ? getSvgNaturalSize(visibleRender.svg) : null),
    [visibleRender],
  )
  const contentSize = svgSize ?? textSize
  // Metin kartının kendi iç boşluğu vardır; diyagram kartındaysa boşluk kartta (`p-6`).
  const cardPad = visibleRender?.format === 'ascii' ? 0 : CARD_PAD
  const warnings = useMemo(() => notableWarnings(visibleRender), [visibleRender])

  // Metin görünümünün boyutu yazı tipine bağlı; DOM'dan ölçülür.
  useEffect(() => {
    const el = textRef.current
    if (!el) return
    const observer = new ResizeObserver(() => {
      setTextSize({ width: el.offsetWidth, height: el.offsetHeight })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [visibleRender])

  const computeFitZoom = useCallback((): number | null => {
    const scroller = scrollRef.current
    if (!scroller || !contentSize) return null
    const cw = scroller.clientWidth
    const ch = scroller.clientHeight
    if (cw <= 0 || ch <= 0) return null
    const z = Math.min(
      (cw - 2 * FIT_PAD) / contentSize.width,
      (ch - 2 * FIT_PAD) / contentSize.height,
    )
    if (!isFinite(z) || z <= 0) return null
    return clampZoom(z)
  }, [contentSize, clampZoom])

  const applyFit = useCallback(() => {
    const z = computeFitZoom()
    if (z == null) return
    autoFitRef.current = true
    setZoom(z)
    setPan({ x: 0, y: 0 })
  }, [computeFitZoom])

  const refitIfAuto = useCallback(() => {
    if (autoFitRef.current) applyFit()
  }, [applyFit])

  const changeZoom = useCallback((nextZoom: number) => {
    autoFitRef.current = false
    setZoom(clampZoom(nextZoom))
  }, [clampZoom])
  const zoomIn = useCallback(() => changeZoom(+(zoom + 0.15).toFixed(2)), [changeZoom, zoom])
  const zoomOut = useCallback(() => changeZoom(+(zoom - 0.15).toFixed(2)), [changeZoom, zoom])
  const resetView = useCallback(() => {
    autoFitRef.current = false
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }, [])

  // İlk render'da ya da içerik boyutu belirgin değişince sığdır; küçük edit'ler zoom'u korur.
  useEffect(() => {
    if (!contentSize) {
      prevFitSizeRef.current = null
      return
    }
    const prev = prevFitSizeRef.current
    const shouldFit =
      !prev ||
      Math.abs(prev.w - contentSize.width) / Math.max(prev.w, 1) > FIT_REFIT_THRESHOLD ||
      Math.abs(prev.h - contentSize.height) / Math.max(prev.h, 1) > FIT_REFIT_THRESHOLD
    prevFitSizeRef.current = { w: contentSize.width, h: contentSize.height }
    if (!shouldFit) return
    applyFit()
  }, [contentSize, applyFit])

  useEffect(() => {
    const scroller = scrollRef.current
    if (!scroller) return
    const last = scroller.getBoundingClientRect()
    const previous = { width: last.width, height: last.height }
    const observer = new ResizeObserver(() => {
      const { width, height } = scroller.getBoundingClientRect()
      if (width === previous.width && height === previous.height) return
      previous.width = width
      previous.height = height
      refitIfAuto()
    })
    observer.observe(scroller)
    return () => observer.disconnect()
  }, [refitIfAuto])

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
      // Tam ekran geçişinde viewport değişir; bir sonraki karede yeniden sığdır.
      requestAnimationFrame(() => refitIfAuto())
    }
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [refitIfAuto])

  const toggleFullscreen = useCallback(() => {
    try {
      if (document.fullscreenElement) {
        // Tam ekrandan çıkışta tarayıcı odağı toggle butonuna geri verir;
        // bu programatik odak tooltip'i faresiz açmasın (yoksa ekranda takılır).
        suppressTooltipFocusOpen(600)
        void document.exitFullscreen().catch(() => {})
      } else if (containerRef.current?.requestFullscreen) {
        void containerRef.current.requestFullscreen().catch(() => {
          setToast(t('preview.fullscreenError'))
        })
      } else {
        setToast(t('preview.fullscreenError'))
      }
    } catch {
      setToast(t('preview.fullscreenError'))
    }
  }, [setToast, t])

  // Pointer Events (fare/dokunmatik/kalem); `touch-action: none` tarayıcının kaydırma/pinch'ini kapatır.
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current
    if (!el) return
    el.setPointerCapture(e.pointerId)
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointersRef.current.size === 2) {
      const [a, b] = Array.from(pointersRef.current.values())
      pinchRef.current = {
        startDist: Math.hypot(a.x - b.x, a.y - b.y),
        startZoom: zoom,
      }
      setDragging(false)
    } else if (pointersRef.current.size === 1) {
      setDragging(true)
    }
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const prev = pointersRef.current.get(e.pointerId)
    if (!prev) return
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })

    if (pointersRef.current.size >= 2 && pinchRef.current && pinchRef.current.startDist > 0) {
      const [a, b] = Array.from(pointersRef.current.values())
      const dist = Math.hypot(a.x - b.x, a.y - b.y)
      const factor = dist / pinchRef.current.startDist
      changeZoom(+(pinchRef.current.startZoom * factor).toFixed(3))
      return
    }

    if (pointersRef.current.size === 1 && dragging) {
      const dx = e.clientX - prev.x
      const dy = e.clientY - prev.y
      autoFitRef.current = false
      setPan((p) => ({ x: p.x + dx, y: p.y + dy }))
    }
  }

  const endPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current
    if (el && el.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId)
    }
    pointersRef.current.delete(e.pointerId)
    if (pointersRef.current.size < 2) pinchRef.current = null
    // Pinch'ten tek parmağa dönüş: kalan parmakla sürüklemeye devam edilebilsin.
    setDragging(pointersRef.current.size === 1)
  }

  // React'in onWheel'i passive olduğundan preventDefault() çalışmaz ve tarayıcı
  // sayfayı da zoom'lar; bu yüzden dinleyici passive:false ile elle eklenir.
  useEffect(() => {
    const scroller = scrollRef.current
    if (!scroller) return
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      autoFitRef.current = false
      setZoom((z) => clampZoom(+(z * (e.deltaY < 0 ? 1.12 : 0.88)).toFixed(3)))
    }
    scroller.addEventListener('wheel', onWheel, { passive: false })
    return () => scroller.removeEventListener('wheel', onWheel)
  }, [clampZoom])

  const shareUrl = useShareUrl({ title, description, code })
  const [flashKey, setFlashKey] = useState(0)

  const handleShare = async () => {
    if (!code.trim()) return
    // Efekt paylaşım menüsünün dönmesini beklemez (menü kullanıcı bitirene kadar açık kalır).
    setFlashKey((k) => k + 1)
    try {
      // Hazır bağlantı varsa `await` yok: paylaş/kopyala çağrısı kullanıcı jesti içinde kalır (Safari).
      const url = shareUrl ?? (await encodeShare({ title, description, code }))
      const result = await deliverShareLink(url, title)
      if (result === 'copied') {
        setToast(
          url.length > LONG_LINK_THRESHOLD
            ? t('share.copiedLong', { length: url.length })
            : t('share.copied'),
        )
      }
    } catch {
      setToast(t('share.failed'))
    }
  }

  const [exportingPng, setExportingPng] = useState(false)

  const handleExportPng = async () => {
    const current = visibleRender
    if (!current || current.format !== 'svg' || !imagesFresh || exportingPng) return
    setExportingPng(true)
    try {
      await exportPng(current.svg, project, pngScale, surface.background)
    } catch (err) {
      setToast(
        err instanceof Error
          ? `${t('preview.exportErrorPrefix')}${err.message}`
          : t('preview.pngError'),
      )
    } finally {
      setExportingPng(false)
    }
  }

  const handleExportSvg = () => {
    const current = visibleRender
    if (!current || current.format !== 'svg' || !imagesFresh) return
    exportSvg(current.svg, project)
  }

  const [exportingText, setExportingText] = useState(false)
  // Metin, görünüm ne olursa olsun dışa aktarım anında ayrıca çizilebildiği için güncel bir çizim yeter.
  const canExportText = isFresh && !exportingText

  const handleExportText = async () => {
    if (!code.trim() || exportingText) return
    setExportingText(true)
    try {
      const shown = visibleRender?.format === 'ascii' && textFresh ? visibleRender : null
      const out = shown ?? (await renderDiagram(code, config, 'ascii'))
      if (out.format === 'ascii') exportText(out.text, project)
    } catch (err) {
      setToast(
        `${t('preview.exportErrorPrefix')}${err instanceof Error ? err.message : t('preview.unknownRenderError')}`,
      )
    } finally {
      setExportingText(false)
    }
  }

  const handleCopyText = async () => {
    const current = visibleRender
    if (current?.format !== 'ascii') return
    try {
      await navigator.clipboard.writeText(current.text)
      setToast(t('preview.textCopied'))
    } catch {
      setToast(t('preview.textCopyFailed'))
    }
  }


  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [importing, setImporting] = useState(false)

  // Ağaçtaki konumlar kırpılmış kaynağa göredir; editör belgesi baştaki boşlukları da içerir.
  const revealNode = (node: SyntaxTreeNode) => {
    const leading = code.length - code.trimStart().length
    revealSource(leading + node.range.start, leading + node.range.end)
  }

  const handleImport = useCallback(
    async (file: File | null) => {
      if (!file) return
      setImporting(true)
      try {
        const { project: p, note } = await importFromFile(file)
        // Bildirim `loadProject`'e verilir: sonradan setToast yedekleme hatası uyarısını ezerdi.
        loadProject({
          code: p.code ?? '',
          title: p.title,
          description: p.description,
          theme: p.theme,
          pngScale: p.pngScale,
          backupCurrent: true,
          notice: note,
        })
      } catch (err) {
        setToast(
          err instanceof Error
            ? `${t('preview.errorPrefix')}${err.message}`
            : t('preview.importFail'),
        )
      } finally {
        setImporting(false)
        if (fileInputRef.current) fileInputRef.current.value = ''
      }
    },
    [loadProject, setToast, t],
  )

  const viewSwitcher = (
    <ViewSwitcher view={view} onChange={(next) => applySettings({ previewFormat: next })} />
  )
  const viewHint =
    view === 'text' ? (
      <>
        <span className="flex min-w-0 flex-1 items-start gap-1.5">
          <TextIcon size={13} className="mt-0.5 shrink-0 text-primary" aria-hidden />
          <span className="min-w-0">{t('preview.textHint')}</span>
        </span>
        <Button
          size="sm"
          variant="ghost"
          onClick={handleCopyText}
          disabled={!textFresh}
          className="shrink-0"
        >
          <Copy size={12} aria-hidden />
          {t('preview.copyText')}
        </Button>
      </>
    ) : view === 'tree' ? (
      <span className="flex min-w-0 flex-1 items-start gap-1.5">
        <ListTree size={13} className="mt-0.5 shrink-0 text-primary" aria-hidden />
        <span className="min-w-0">{t('preview.treeHint')}</span>
      </span>
    ) : null

  return (
    <div
      ref={containerRef}
      className="relative flex h-full flex-col bg-bg-base"
    >
      {flashKey > 0 ? (
        <div
          key={flashKey}
          aria-hidden
          onAnimationEnd={() => setFlashKey(0)}
          className="share-flash pointer-events-none absolute inset-0 z-30"
        />
      ) : null}
      <Toolbar
        zoom={zoom}
        zoomIn={zoomIn}
        zoomOut={zoomOut}
        resetView={resetView}
        onFit={applyFit}
        zoomDisabled={isTree}
        switcher={viewSwitcher}
        panelOpen={panelShown}
        onTogglePanel={() => setPanelOpen(!panelShown)}
        lookDisabled={view !== 'svg'}
        onImport={() => fileInputRef.current?.click()}
        importing={importing}
        onShare={handleShare}
        canShare={code.trim().length > 0}
        onPng={handleExportPng}
        onSvg={handleExportSvg}
        onText={handleExportText}
        onMmd={() => exportMmd(project)}
        onJson={() => exportJson(project)}
        onMd={() => exportMarkdown(project)}
        onToggleFullscreen={toggleFullscreen}
        isFullscreen={isFullscreen}
        textReady={canExportText}
        exportingText={exportingText}
        imagesReady={imagesFresh && !exportingPng}
        imageHint={
          imagesFresh && !exportingPng
            ? undefined
            : view === 'svg'
              ? t('preview.imagesStale')
              : t('preview.imagesNeedSvg')
        }
        exportingPng={exportingPng}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept=".mmd,.md,.markdown,.json,.txt"
        onChange={(e) => void handleImport(e.target.files?.[0] ?? null)}
        className="hidden"
      />

      {viewHint ? <ViewHint>{viewHint}</ViewHint> : null}

      <div className="relative flex min-h-0 flex-1">
        {/* Panel, düğmesinin yanında olması için önizlemenin sol kenarına yaslanır. */}
        {panelShown ? <DiagramSettingsPanel onClose={() => setPanelOpen(false)} /> : null}
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">

          <div
            ref={scrollRef}
            className={`preview-scroll relative min-h-0 flex-1 overflow-auto ${isTree ? 'bg-bg-surface' : 'preview-canvas'}`}
            style={
              isTree
                ? { touchAction: 'auto' }
                : { cursor: dragging ? 'grabbing' : 'grab', touchAction: 'none' }
            }
            onPointerDown={isTree ? undefined : onPointerDown}
            onPointerMove={isTree ? undefined : onPointerMove}
            onPointerUp={isTree ? undefined : endPointer}
            onPointerCancel={isTree ? undefined : endPointer}
          >
            {visibleRender?.format === 'tree' ? (
              visibleRender.root ? (
                <div className="mx-auto w-full max-w-3xl px-2 pb-6">
                  <p className="px-2 pt-2 font-mono text-2xs text-text-subtle">
                    {t('preview.treeMeta', {
                      type: visibleRender.diagramType,
                      count: visibleRender.nodeCount,
                    })}
                  </p>
                  <SyntaxTreeView
                    key={visibleRender.seq}
                    root={visibleRender.root}
                    onReveal={revealNode}
                  />
                </div>
              ) : (
                <div className="p-6 text-sm text-text-subtle">{t('preview.treeUnavailable')}</div>
              )
            ) : visibleRender ? (
              <div className="flex min-h-full min-w-full p-8">
                {/* `m-auto`: içerik sığarsa ortalar, sığmazsa boşlukları sıfırlar; taşma yalnız kaydırılabilir yönde olur. */}
                <div
                  className="relative m-auto shrink-0"
                  style={{
                    width: contentSize ? `${(contentSize.width + 2 * cardPad) * zoom}px` : undefined,
                    height: contentSize ? `${(contentSize.height + 2 * cardPad) * zoom}px` : undefined,
                  }}
                >
                  <div
                    className={`preview-diagram absolute left-0 top-0 overflow-hidden rounded-lg shadow-sm ring-1 ring-border ${cardPad ? 'p-6' : ''}`}
                    style={{
                      width: contentSize ? `${contentSize.width + 2 * cardPad}px` : undefined,
                      height: contentSize ? `${contentSize.height + 2 * cardPad}px` : undefined,
                      backgroundColor: cardPad ? surface.background : TEXT_SURFACE.background,
                      color: cardPad ? surface.color : TEXT_SURFACE.color,
                      transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                      transformOrigin: 'top left',
                      transition: dragging ? 'none' : 'transform 120ms ease-out',
                      opacity: error ? 0.35 : 1,
                    }}
                  >
                    {visibleRender.format === 'svg' ? (
                      // `display: contents`: sarmalayıcı kutu üretmez, SVG kartın doğrudan çocuğu gibi dizilir.
                      <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: visibleRender.svg }} />
                    ) : (
                      // `max-content`: ölçüm kartın eski genişliğinden etkilenmesin, blok kendi doğal boyutunu versin.
                      <div ref={textRef} style={{ width: 'max-content' }}>
                        <div
                          className="flex items-center gap-1.5 whitespace-nowrap border-b border-white/10 px-4 py-1.5 font-mono text-2xs"
                          style={{ color: TEXT_SURFACE.muted }}
                        >
                          <Terminal size={11} aria-hidden />
                          {t('preview.textMeta', {
                            charset: asciiCharset === 'unicode' ? 'Unicode' : 'ASCII',
                            columns: visibleRender.columns,
                            rows: visibleRender.rows,
                          })}
                        </div>
                        <pre className="m-0 whitespace-pre px-4 py-3 font-mono text-xs leading-4">
                          {visibleRender.text}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : !error ? (
              <div className="flex min-h-full min-w-full p-8">
                <div className="m-auto p-6 text-sm text-text-subtle">
                  {code.trim() ? t('preview.previewNotReady') : t('preview.emptyHint')}
                </div>
              </div>
            ) : null}

            {error ? (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
                <div className="pointer-events-auto flex max-w-md flex-col items-center gap-3 rounded-xl border border-danger/50 bg-danger-soft p-6 text-center text-text shadow-lg">
                  <AlertTriangle size={28} className="text-danger" />
                  <p className="text-sm font-semibold">{t('preview.renderErrorTitle')}</p>
                  <pre className="max-h-60 w-full overflow-auto whitespace-pre-wrap text-left text-xs">{error}</pre>
                </div>
              </div>
            ) : null}

            {rendering && visibleRender && !error ? (
              <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-bg-surface px-3 py-1 text-xs font-medium text-text-muted shadow-sm ring-1 ring-border">
                  <Loader2 size={12} className="animate-spin" />
                  {t('preview.statusRendering')}
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border bg-bg-surface px-3 py-1.5 text-xs text-text-subtle">
        <span className="flex items-center gap-1.5" role="status">
          {error ? (
            <>
              <AlertTriangle size={12} className="text-danger" /> {t('preview.statusError')}
            </>
          ) : rendering ? (
            <>
              <Loader2 size={12} className="animate-spin" /> {t('preview.statusRendering')}
            </>
          ) : (
            <>
              <CheckCircle2 size={12} className="text-success" /> {t('preview.statusDone')}
            </>
          )}
        </span>
        <span className="flex items-center gap-1.5" role="status">
          {draftState === 'pending' ? (
            <>
              <Loader2 size={12} className="animate-spin" /> {t('preview.saveSaving')}
            </>
          ) : draftState === 'error' ? (
            <>
              <HardDriveDownload size={12} className="text-danger" /> {t('preview.saveError')}
            </>
          ) : (
            <>
              <HardDrive size={12} className="text-success" /> {t('preview.saveSaved')}
            </>
          )}
        </span>
        <span className="flex min-w-0 items-center gap-1.5">
          {warnings.length > 0 ? <WarningsPanel warnings={warnings} /> : null}
          {isTree ? null : (
            <span className="tabular-nums">{t('preview.zoomPercent', { pct: Math.round(zoom * 100) })}</span>
          )}
        </span>
      </div>
    </div>
  )
}

function WarningsPanel({ warnings }: { warnings: RenderWarning[] }) {
  const [open, setOpen] = useState(false)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const { t } = useTranslation()

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-medium text-warning transition hover:bg-warning-soft"
      >
        <AlertTriangle size={12} />
        {warnings.length === 1
          ? t('preview.warningOne')
          : t('preview.warningMany', { count: warnings.length })}
      </button>
      {open ? (
        <div
          role="dialog"
          aria-label={t('preview.warningsTitle')}
          className="absolute bottom-full right-0 z-20 mb-2 w-80 rounded-lg border border-border bg-bg-surface p-3 text-left shadow-lg"
        >
          <p className="text-xs font-semibold text-text">{t('preview.warningsTitle')}</p>
          <p className="mt-1 text-xs leading-relaxed text-text-subtle">{t('preview.warningsDesc')}</p>
          <ul className="mt-2 max-h-56 space-y-2 overflow-auto">
            {warnings.map((w, i) => (
              <li key={`${w.code}-${i}`} className="text-xs leading-relaxed">
                <span className="font-mono font-medium text-warning">{w.code}</span>
                <span className="mt-0.5 block whitespace-pre-wrap break-words text-text-muted">
                  {w.message}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}

interface ToolbarProps {
  zoom: number
  zoomIn: () => void
  zoomOut: () => void
  resetView: () => void
  onFit: () => void
  /** Yakınlaştırma anlamsız olan görünümde (sözdizimi ağacı) denetimler kapatılır. */
  zoomDisabled: boolean
  /** Önizleme seçicisi (Diyagram · Metin · Sözdizimi ağacı); sağdaki işlem düğmelerinin önünde durur */
  switcher: React.ReactNode
  panelOpen: boolean
  onTogglePanel: () => void
  lookDisabled: boolean
  onImport: () => void
  importing: boolean
  onShare: () => void
  canShare: boolean
  onPng: () => void
  onSvg: () => void
  onText: () => void
  onMmd: () => void
  onJson: () => void
  onMd: () => void
  onToggleFullscreen: () => void
  isFullscreen: boolean
  /** Metin dışa aktarımı güncel çizime denk mi? */
  textReady: boolean
  exportingText: boolean
  /** PNG/SVG dışa aktarımı güncel render'a denk mi? */
  imagesReady: boolean
  /** Görsel dışa aktarım kapalıyken nedeni (metin/ağaç görünümü ya da bekleyen çizim) */
  imageHint?: string
  exportingPng: boolean
}

function Toolbar(props: ToolbarProps) {
  const [exportMenu, setExportMenu] = useState(false)
  const exportBtnRef = useRef<HTMLButtonElement | null>(null)
  const { t } = useTranslation()

  const closeAllMenus = () => setExportMenu(false)

  useEffect(() => {
    if (!exportMenu) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAllMenus()
        exportBtnRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [exportMenu])

  const imageItemClass = props.imagesReady ? '' : 'opacity-50'
  const imageHint = props.imageHint

  return (
    <div className="@container flex items-center gap-1 border-b border-border bg-bg-surface px-3 py-2">
      <IconButton
        label={props.isFullscreen ? t('preview.exitFullscreen') : t('preview.fullscreen')}
        onClick={props.onToggleFullscreen}
        className="@max-sm:hidden"
      >
        {props.isFullscreen ? <Minimize /> : <Maximize />}
      </IconButton>

      <IconButton
        label={t('preview.zoomOut')}
        onClick={props.zoomOut}
        disabled={props.zoomDisabled || props.zoom <= MIN_ZOOM}
        className="@max-md:hidden"
      >
        <ZoomOut />
      </IconButton>
      <Tooltip label={t('preview.resetZoom')} side="bottom">
        <button
          type="button"
          onClick={props.resetView}
          disabled={props.zoomDisabled}
          aria-label={t('preview.resetZoom')}
          className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-xs tabular-nums text-text-muted transition enabled:hover:bg-primary-soft enabled:hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
        >
          %{Math.round(props.zoom * 100)}
        </button>
      </Tooltip>
      <IconButton
        label={t('preview.zoomIn')}
        onClick={props.zoomIn}
        disabled={props.zoomDisabled || props.zoom >= MAX_ZOOM}
        className="@max-md:hidden"
      >
        <ZoomIn />
      </IconButton>
      <IconButton
        label={t('preview.fitToScreen')}
        onClick={props.onFit}
        disabled={props.zoomDisabled}
        className="@max-sm:hidden"
      >
        <Frame />
      </IconButton>
      <div className="mx-0.5 h-5 w-px bg-border" />
      <IconButton
        label={t('diagramPanel.openTooltip')}
        side="bottom"
        variant={props.panelOpen ? 'primary' : 'ghost'}
        aria-pressed={props.panelOpen}
        disabled={props.lookDisabled}
        onClick={props.onTogglePanel}
      >
        <SlidersHorizontal />
      </IconButton>

      <div className="relative ml-auto flex items-center gap-1.5">
        {props.switcher}
        <div className="mx-0.5 h-5 w-px bg-border" />
        <IconButton
          label={t('share.tooltip')}
          side="bottom"
          onClick={props.onShare}
          disabled={!props.canShare}
        >
          <Share2 />
        </IconButton>

        <IconButton
          label={t('preview.importTooltip')}
          side="bottom"
          onClick={props.onImport}
          disabled={props.importing}
        >
          {props.importing ? (
            <Loader2 className="animate-spin" />
          ) : (
            <FileUp />
          )}
        </IconButton>

        <IconButton
          ref={exportBtnRef}
          label={t('preview.exportTooltip')}
          side="bottom"
          variant="primary"
          aria-haspopup="menu"
          aria-expanded={exportMenu}
          onClick={() => setExportMenu((v) => !v)}
        >
          <Download />
        </IconButton>
        {exportMenu ? (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={closeAllMenus}
              aria-hidden
            />
            <div
              role="menu"
              aria-label={t('preview.export')}
              className="absolute right-0 z-20 mt-1 w-44 overflow-hidden rounded-md border border-border bg-bg-surface py-1 text-sm shadow-lg"
              style={{ top: '100%' }}
            >
              <MenuItem
                role="menuitem"
                disabled={!props.imagesReady}
                title={imageHint}
                className={imageItemClass}
                onClick={() => {
                  props.onPng()
                  setExportMenu(false)
                }}
              >
                {props.exportingPng ? t('preview.statusRendering') : t('preview.pngImage')}
              </MenuItem>
              <MenuItem
                role="menuitem"
                disabled={!props.imagesReady}
                title={imageHint}
                className={imageItemClass}
                onClick={() => {
                  props.onSvg()
                  setExportMenu(false)
                }}
              >
                {t('preview.svgVector')}
              </MenuItem>
              <div className="my-1 h-px bg-border" />
              <MenuItem
                role="menuitem"
                disabled={!props.textReady}
                onClick={() => {
                  props.onText()
                  setExportMenu(false)
                }}
              >
                {props.exportingText ? t('preview.statusRendering') : t('preview.textFile')}
              </MenuItem>
              <div className="my-1 h-px bg-border" />
              <MenuItem role="menuitem" onClick={() => { props.onMd(); setExportMenu(false) }}>
                {t('preview.markdown')}
              </MenuItem>
              <MenuItem role="menuitem" onClick={() => { props.onMmd(); setExportMenu(false) }}>
                {t('preview.mermaidSource')}
              </MenuItem>
              <MenuItem role="menuitem" onClick={() => { props.onJson(); setExportMenu(false) }}>
                {t('preview.project')}
              </MenuItem>
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}

const VIEWS: readonly (readonly [PreviewFormat, TranslationKey, React.ComponentType<{ className?: string }>])[] = [
  ['svg', 'preview.viewDiagram', Waypoints],
  ['text', 'preview.viewText', TextIcon],
  ['tree', 'preview.viewTree', ListTree],
]

/** Önizleme seçicisi. Dar araç çubuğunda etiketler gizlenir (yalnız simge + ipucu). */
function ViewSwitcher({
  view,
  onChange,
}: {
  view: PreviewFormat
  onChange: (view: PreviewFormat) => void
}) {
  const { t } = useTranslation()
  return (
    <div
      role="group"
      aria-label={t('preview.viewLabel')}
      className="inline-flex shrink-0 rounded-lg border border-border bg-bg-subtle p-0.5"
    >
      {VIEWS.map(([id, labelKey, Icon]) => {
        const label = t(labelKey)
        return (
          <button
            key={id}
            type="button"
            aria-pressed={view === id}
            title={label}
            onClick={() => onChange(id)}
            className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition [&_svg]:h-4 [&_svg]:w-4 ${
              view === id ? 'bg-primary text-on-primary shadow-sm' : 'text-text-muted hover:text-primary'
            }`}
          >
            <Icon />
            <span className="hidden @2xl:inline">{label}</span>
          </button>
        )
      })}
    </div>
  )
}

/** Görünümün ne olduğunu açıklayan satır (metin ve ağaç görünümünde); metin sarmalansa da düğme sağda kalır. */
function ViewHint({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex shrink-0 items-center border-b border-border bg-bg-subtle/70 px-3 py-1.5">
      <div className="flex min-w-0 flex-1 items-center gap-3 text-xs leading-relaxed text-text-muted">
        {children}
      </div>
    </div>
  )
}
