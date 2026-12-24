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
} from 'lucide-react'

import { useDiagramStore } from '../../store/diagramStore'
import { useSettingsStore } from '../../store/settingsStore'
import type { AppTheme, DiagramLayout } from '../../types/project'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useShareUrl } from '../../hooks/useShareUrl'
import { renderMermaid, parseError } from '../../services/mermaidRenderer'
import { exportPng, exportSvg, exportMmd, exportJson, exportMarkdown } from '../../services/exporters/files'
import { importFromFile } from '../../services/importers/fileReader'
import { LONG_LINK_THRESHOLD, deliverShareLink, encodeShare } from '../../services/share/shareLink'
import { useTranslation } from '../../lib/i18n'
import { IconButton } from '../ui/Button'
import { MenuItem } from '../ui/MenuItem'
import { Tooltip } from '../Layout/Tooltip'
import { suppressTooltipFocusOpen } from '../Layout/tooltipFocus'

const MIN_ZOOM = 0.1
const MAX_ZOOM = 10
// p-8 (32px) + p-6 (24px) her iki yanda -> toplam iç boşluk
const FIT_PAD = 56
const FIT_REFIT_THRESHOLD = 0.15

interface RenderResult {
  svg: string
  code: string
  theme: AppTheme
  layout: DiagramLayout
}

function getSvgNaturalSize(svgString: string): { width: number; height: number } | null {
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
  const { t } = useTranslation()

  const debouncedCode = useDebouncedValue(code, 250)

  const [render, setRender] = useState<RenderResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [rendering, setRendering] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const containerRef = useRef<HTMLDivElement | null>(null)
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map())
  const pinchRef = useRef<{ startDist: number; startZoom: number } | null>(null)
  const prevFitSizeRef = useRef<{ w: number; h: number } | null>(null)
  // Kullanıcı zoom/pan'e dokunmadıkça görünüm pencereye otomatik sığdırılır.
  const autoFitRef = useRef(true)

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
    renderMermaid(debouncedCode, theme, layout, controller.signal)
      .then((out) => {
        if (cancelled) return
        setRender({ svg: out, code: debouncedCode, theme, layout })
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
  }, [debouncedCode, theme, layout])

  // Görsel dışa aktarımı yalnızca SVG mevcut kaynak + tema + yerleşim sürümüne denkse güvenli.
  const imagesFresh =
    render !== null && render.code === code && render.theme === theme && render.layout === layout

  const clampZoom = useCallback((z: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z)), [])
  const svgSize = useMemo(() => (render ? getSvgNaturalSize(render.svg) : null), [render])

  const computeFitZoom = useCallback((): number | null => {
    const scroller = scrollRef.current
    if (!scroller || !svgSize) return null
    const cw = scroller.clientWidth
    const ch = scroller.clientHeight
    if (cw <= 0 || ch <= 0) return null
    const z = Math.min(
      (cw - 2 * FIT_PAD) / svgSize.width,
      (ch - 2 * FIT_PAD) / svgSize.height,
    )
    if (!isFinite(z) || z <= 0) return null
    return clampZoom(z)
  }, [svgSize, clampZoom])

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

  // İlk render'da ya da SVG boyutu belirgin değişince sığdır; küçük edit'ler zoom'u korur.
  useEffect(() => {
    if (!svgSize) {
      prevFitSizeRef.current = null
      return
    }
    const prev = prevFitSizeRef.current
    const shouldFit =
      !prev ||
      Math.abs(prev.w - svgSize.width) / Math.max(prev.w, 1) > FIT_REFIT_THRESHOLD ||
      Math.abs(prev.h - svgSize.height) / Math.max(prev.h, 1) > FIT_REFIT_THRESHOLD
    prevFitSizeRef.current = { w: svgSize.width, h: svgSize.height }
    if (!shouldFit) return
    applyFit()
  }, [svgSize, applyFit])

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
    if (!render || !imagesFresh || exportingPng) return
    setExportingPng(true)
    try {
      await exportPng(render.svg, project, pngScale)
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
    if (!render || !imagesFresh) return
    exportSvg(render.svg, project)
  }

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [importing, setImporting] = useState(false)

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
        onImport={() => fileInputRef.current?.click()}
        importing={importing}
        onShare={handleShare}
        canShare={code.trim().length > 0}
        onPng={handleExportPng}
        onSvg={handleExportSvg}
        onMmd={() => exportMmd(project)}
        onJson={() => exportJson(project)}
        onMd={() => exportMarkdown(project)}
        onToggleFullscreen={toggleFullscreen}
        isFullscreen={isFullscreen}
        imagesReady={imagesFresh && !exportingPng}
        exportingPng={exportingPng}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept=".mmd,.md,.markdown,.json,.txt"
        onChange={(e) => void handleImport(e.target.files?.[0] ?? null)}
        className="hidden"
      />

      <div
        ref={scrollRef}
        className="preview-scroll preview-canvas relative flex-1 cursor-grab overflow-auto"
        style={{ cursor: dragging ? 'grabbing' : 'grab', touchAction: 'none' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
      >
        <div
          className="flex min-h-full min-w-full items-center justify-center p-8"
        >
          {render ? (
            <div
              className="relative shrink-0"
              style={{
                width: svgSize ? `${(svgSize.width + 48) * zoom}px` : undefined,
                height: svgSize ? `${(svgSize.height + 48) * zoom}px` : undefined,
              }}
            >
              <div
                className="preview-diagram absolute left-0 top-0 rounded-lg bg-bg-surface p-6 shadow-sm ring-1 ring-border"
                style={{
                  width: svgSize ? `${svgSize.width + 48}px` : undefined,
                  height: svgSize ? `${svgSize.height + 48}px` : undefined,
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: 'top left',
                  transition: dragging ? 'none' : 'transform 120ms ease-out',
                  opacity: error ? 0.35 : 1,
                }}
                dangerouslySetInnerHTML={{ __html: render.svg }}
              />
            </div>
          ) : !error ? (
            <div className="text-sm text-text-subtle">
              {code.trim() ? t('preview.previewNotReady') : t('preview.emptyHint')}
            </div>
          ) : null}
        </div>

        {error ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
            <div className="pointer-events-auto flex max-w-md flex-col items-center gap-3 rounded-xl border border-danger/50 bg-danger-soft p-6 text-center text-text shadow-lg">
              <AlertTriangle size={28} className="text-danger" />
              <p className="text-sm font-semibold">{t('preview.renderErrorTitle')}</p>
              <pre className="max-h-60 w-full overflow-auto whitespace-pre-wrap text-left text-xs">{error}</pre>
            </div>
          </div>
        ) : null}

        {rendering && render && !error ? (
          <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-bg-surface px-3 py-1 text-xs font-medium text-text-muted shadow-sm ring-1 ring-border">
              <Loader2 size={12} className="animate-spin" />
              {t('preview.statusRendering')}
            </span>
          </div>
        ) : null}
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
        <span className="tabular-nums">{t('preview.zoomPercent', { pct: Math.round(zoom * 100) })}</span>
      </div>
    </div>
  )
}

interface ToolbarProps {
  zoom: number
  zoomIn: () => void
  zoomOut: () => void
  resetView: () => void
  onFit: () => void
  onImport: () => void
  importing: boolean
  onShare: () => void
  canShare: boolean
  onPng: () => void
  onSvg: () => void
  onMmd: () => void
  onJson: () => void
  onMd: () => void
  onToggleFullscreen: () => void
  isFullscreen: boolean
  /** PNG/SVG dışa aktarımı güncel render'a denk mi? */
  imagesReady: boolean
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

  return (
    <div className="@container flex items-center gap-1 border-b border-border bg-bg-surface px-3 py-2">
      <IconButton
        label={props.isFullscreen ? t('preview.exitFullscreen') : t('preview.fullscreen')}
        onClick={props.onToggleFullscreen}
      >
        {props.isFullscreen ? <Minimize /> : <Maximize />}
      </IconButton>

      <IconButton label={t('preview.zoomOut')} onClick={props.zoomOut} disabled={props.zoom <= MIN_ZOOM}>
        <ZoomOut />
      </IconButton>
      <Tooltip label={t('preview.resetZoom')} side="bottom">
        <button
          type="button"
          onClick={props.resetView}
          className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-xs tabular-nums text-text-muted transition hover:bg-primary-soft hover:text-primary"
        >
          %{Math.round(props.zoom * 100)}
        </button>
      </Tooltip>
      <IconButton label={t('preview.zoomIn')} onClick={props.zoomIn} disabled={props.zoom >= MAX_ZOOM}>
        <ZoomIn />
      </IconButton>
      <IconButton label={t('preview.fitToScreen')} onClick={props.onFit}>
        <Frame />
      </IconButton>

      <div className="mx-0.5 h-5 w-px bg-border" />

      <div className="relative ml-auto flex items-center gap-1.5">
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
                title={props.imagesReady ? undefined : t('preview.imagesStale')}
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
                title={props.imagesReady ? undefined : t('preview.imagesStale')}
                className={imageItemClass}
                onClick={() => {
                  props.onSvg()
                  setExportMenu(false)
                }}
              >
                {t('preview.svgVector')}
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
