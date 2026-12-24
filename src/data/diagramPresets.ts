import type { SettingsPatch } from '../store/settingsStore'

/** Bir hazır görünümün değiştirdiği ayarlar; geri kalanına dokunulmaz. */
export type PresetSettings = Pick<
  SettingsPatch,
  'diagramTheme' | 'layout' | 'lineHops' | 'handDrawn'
>

const PRESET_KEYS: readonly (keyof PresetSettings)[] = [
  'diagramTheme',
  'layout',
  'lineHops',
  'handDrawn',
]

export interface DiagramPreset {
  id: 'modern' | 'classic' | 'sketch'
  /** Kart üzerindeki miniatur: düğüm dolgusu, kenarı ve el çizimi mi */
  swatch: { fill: string; stroke: string; sketch: boolean }
  settings: PresetSettings
}

export const DIAGRAM_PRESETS: readonly DiagramPreset[] = [
  {
    id: 'modern',
    swatch: { fill: '#f0f1fe', stroke: '#6a6fdc', sketch: false },
    settings: { diagramTheme: 'default', layout: 'elk', lineHops: 'arc', handDrawn: false },
  },
  {
    id: 'classic',
    swatch: { fill: '#ececff', stroke: '#9370db', sketch: false },
    settings: { diagramTheme: 'classic', layout: 'elk', lineHops: 'arc', handDrawn: false },
  },
  {
    id: 'sketch',
    swatch: { fill: '#cde498', stroke: '#6eaa49', sketch: true },
    settings: { diagramTheme: 'forest', layout: 'elk', lineHops: 'gap', handDrawn: true },
  },
]

/** Ayarları bu hazır görünümle bire bir aynı olan görünüm; yoksa null. */
export function matchingPreset(settings: SettingsPatch): DiagramPreset | null {
  return (
    DIAGRAM_PRESETS.find((preset) =>
      PRESET_KEYS.every((key) => settings[key] === preset.settings[key]),
    ) ?? null
  )
}
