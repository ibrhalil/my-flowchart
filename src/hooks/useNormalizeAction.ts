import { useCallback } from 'react'

import { useDiagramStore } from '../store/diagramStore'
import { useTranslation } from '../lib/i18n'
import { canParse } from '../services/mermaidRenderer'
import { closeUnclosedLabels, isFlowchartLike, normalizeMermaid } from '../services/transform/normalizeMermaid'

export function useNormalizeAction(): {
  run: () => void
  canRun: boolean
} {
  const code = useDiagramStore((s) => s.code)
  const setCode = useDiagramStore((s) => s.setCode)
  const setToast = useDiagramStore((s) => s.setToast)
  const { t } = useTranslation()

  const run = useCallback(() => {
    if (!isFlowchartLike(code)) {
      setToast(t('editor.normalizeNoBlock'))
      return
    }
    const report = normalizeMermaid(code)

    const apply = (result: string) => {
      if (useDiagramStore.getState().code !== code) {
        setToast(t('editor.normalizeStale'))
        return
      }
      setCode(result)
      const parts: string[] = []
      if (report.renamed) parts.push(`${report.renamed} ${t('editor.normalizeIdUnit')}`)
      if (report.quoted) parts.push(`${report.quoted} ${t('editor.normalizeLabelUnit')}`)
      setToast(t('editor.normalizeDone', { detail: parts.length ? `: ${parts.join(' + ')}` : '' }))
    }

    // Sonuç Mermaid ayrıştırıcısıyla doğrulanmadan uygulanmaz; dönüşüm geçerli bir kaynağı
    // bozuyorsa kaynağa dokunulmaz.
    void (async () => {
      if (report.code !== code && (await canParse(report.code))) {
        apply(report.code)
        return
      }

      // Kaynak çözümlenmiyorsa kapanmamış etiketler kapatılıp bir daha denenir. Kapatma tahminî
      // olduğundan geçerli bir kaynağa asla uygulanmaz.
      const repaired = closeUnclosedLabels(report.code)
      if (
        repaired !== report.code &&
        !(await canParse(code)) &&
        (await canParse(repaired))
      ) {
        apply(repaired)
        return
      }

      const valid = report.unchanged && (await canParse(code))
      setToast(t(valid ? 'editor.normalizeUnchanged' : 'editor.normalizeFailed'))
    })()
  }, [code, setCode, setToast, t])

  return { run, canRun: isFlowchartLike(code) }
}
