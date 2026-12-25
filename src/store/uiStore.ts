import { create } from 'zustand'

/** Arayüze özgü, kalıcı olmayan durum: paneller arası kısa süreli istekler. */

export interface SourceSelection {
  from: number
  to: number
  /** Her istek benzersiz olsun ki aynı aralık yeniden istendiğinde de uygulanır. */
  nonce: number
}

interface UiState {
  sourceSelection: SourceSelection | null
  /** Editörde bir kaynak aralığını seçip görünür kılar (sözdizimi ağacından tıklama). */
  revealSource: (from: number, to: number) => void
}

let nextNonce = 0

export const useUiStore = create<UiState>((set) => ({
  sourceSelection: null,
  revealSource: (from, to) => set({ sourceSelection: { from, to, nonce: (nextNonce += 1) } }),
}))
