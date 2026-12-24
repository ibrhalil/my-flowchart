import { useEffect, useRef } from 'react'

import { Compartment, EditorState } from '@codemirror/state'
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { searchKeymap, highlightSelectionMatches } from '@codemirror/search'
import {
  bracketMatching,
  foldGutter,
  indentOnInput,
  indentUnit,
} from '@codemirror/language'
import { lintGutter } from '@codemirror/lint'

import { useDiagramStore } from '../../store/diagramStore'
import { useSettingsStore } from '../../store/settingsStore'
import { useUiStore } from '../../store/uiStore'
import {
  mermaidLanguage,
  mermaidThemeExtensions,
} from './mermaidLanguage'
import { mermaidLinter } from './mermaidLinter'

const themeCompartment = new Compartment()

interface CodeEditorProps {
  className?: string
}

export function CodeEditor({ className }: CodeEditorProps) {
  const hostRef = useRef<HTMLDivElement | null>(null)
  const viewRef = useRef<EditorView | null>(null)

  const code = useDiagramStore((s) => s.code)
  const setCode = useDiagramStore((s) => s.setCode)
  const theme = useSettingsStore((s) => s.theme)
  const editorFontSize = useSettingsStore((s) => s.editorFontSize)
  const sourceSelection = useUiStore((s) => s.sourceSelection)

  // Ref render dışında güncellenir (React kuralı); dinleyici ve kurulum efektleri her zaman son kodu okur.
  const codeRef = useRef(code)
  useEffect(() => {
    codeRef.current = code
  }, [code])

  useEffect(() => {
    if (!hostRef.current) return

    const updateListener = EditorView.updateListener.of((u) => {
      if (u.docChanged) {
        const next = u.state.doc.toString()
        if (next !== codeRef.current) setCode(next)
      }
    })

    const state = EditorState.create({
      doc: codeRef.current,
      extensions: [
        lineNumbers(),
        foldGutter({ openText: '▾', closedText: '▸' }),
        history(),
        indentOnInput(),
        indentUnit.of('  '),
        bracketMatching(),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        highlightSelectionMatches(),
        lintGutter(),
        mermaidLinter,
        keymap.of([
          ...defaultKeymap,
          ...historyKeymap,
          ...searchKeymap,
          indentWithTab,
        ]),
        mermaidLanguage(),
        themeCompartment.of(mermaidThemeExtensions(theme === 'dark')),
        EditorView.lineWrapping,
        updateListener,
      ],
    })

    const view = new EditorView({ state, parent: hostRef.current })
    viewRef.current = view

    return () => {
      view.destroy()
      viewRef.current = null
    }
    // Editör yalnızca bir kez kurulur; tema değişimleri yukarıdaki reconfigure effect'i ile canlı uygulanır.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    view.dispatch({
      effects: themeCompartment.reconfigure(mermaidThemeExtensions(theme === 'dark')),
    })
  }, [theme])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    view.dom.style.fontSize = `${editorFontSize}px`
  }, [editorFontSize])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    const current = view.state.doc.toString()
    if (current !== code) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: code },
      })
    }
  }, [code])

  // Sözdizimi ağacından tıklanan düğümün kaynak aralığı seçilir ve görünür kaydırılır.
  useEffect(() => {
    const view = viewRef.current
    if (!view || !sourceSelection) return
    // Kaynak o aradan beri kısalmış olabilir; seçim belgenin içinde kalsın.
    const max = view.state.doc.length
    const from = Math.min(sourceSelection.from, max)
    const to = Math.min(sourceSelection.to, max)
    view.dispatch({
      selection: { anchor: from, head: to },
      effects: EditorView.scrollIntoView(from, { y: 'center' }),
    })
    view.focus()
  }, [sourceSelection])

  return (
    <div
      ref={hostRef}
      className={`cm-host h-full w-full overflow-hidden bg-bg-surface ${className ?? ''}`}
    />
  )
}
