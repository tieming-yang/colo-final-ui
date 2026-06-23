export interface ThemePaletteOption {
  key: string
  label: string
  description: string
  swatches: string[]
  source: 'builtin' | 'custom'
}

export interface BuiltinColorPalette extends ThemePaletteOption {
  source: 'builtin'
}

export const COLOR_PALETTES = [
  {
    key: 'anthropic',
    label: 'Anthropic',
    description: 'Warm operator surface for ColoAgents.',
    swatches: ['#141413', '#d97757', '#6a9bcc', '#788c5d'],
    source: 'builtin'
  },
  {
    key: 'apple',
    label: 'Apple',
    description: 'Minimal, airy, and system-native.',
    swatches: ['#f5f5f7', '#007aff', '#8e8e93', '#30d158'],
    source: 'builtin'
  },
  {
    key: 'mono',
    label: 'Mono',
    description: 'Landing page inspired dark slate-navy theme with glowing blue buttons.',
    swatches: ['#090a0f', '#9bc8ef', '#3d6da2', '#10121a'],
    source: 'builtin'
  }
] as const satisfies readonly BuiltinColorPalette[]

export type ColorPaletteKey = (typeof COLOR_PALETTES)[number]['key']

export const DEFAULT_COLOR_PALETTE: ColorPaletteKey = 'anthropic'

export const COLOR_PALETTE_KEYS = COLOR_PALETTES.map(palette => palette.key)

export function isColorPaletteKey(value: unknown): value is ColorPaletteKey {
  return typeof value === 'string' && COLOR_PALETTES.some(palette => palette.key === value)
}
