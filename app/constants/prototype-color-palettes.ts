import type { ThemePaletteOption } from '~/constants/color-palettes'

export const COLOR_SCALE_STEPS = [
  '50',
  '100',
  '200',
  '300',
  '400',
  '500',
  '600',
  '700',
  '800',
  '900',
  '950'
] as const

export const SEMANTIC_COLOR_KEYS = [
  'primary',
  'secondary',
  'success',
  'info',
  'warning',
  'error',
  'neutral'
] as const

export const UI_TOKEN_KEYS = [
  'textDimmed',
  'textMuted',
  'textToned',
  'text',
  'textHighlighted',
  'textInverted',
  'bg',
  'bgMuted',
  'bgElevated',
  'bgAccented',
  'bgInverted',
  'border',
  'borderMuted',
  'borderAccented',
  'borderInverted'
] as const

export const CUSTOM_COLOR_PALETTE_STORAGE_KEY = 'coloagents-custom-palettes'

export type ColorScaleStep = (typeof COLOR_SCALE_STEPS)[number]
export type SemanticColorKey = (typeof SEMANTIC_COLOR_KEYS)[number]
export type UiTokenKey = (typeof UI_TOKEN_KEYS)[number]

export type PrototypeColorScale = Record<ColorScaleStep, string>
export type PrototypeSemanticColors = Record<SemanticColorKey, PrototypeColorScale>
export type PrototypeUiTokens = Record<UiTokenKey, string>

export interface PrototypePaletteMode {
  colors: PrototypeSemanticColors
  ui: PrototypeUiTokens
}

export interface PrototypePaletteDefinition {
  key: string
  name: string
  description: string
  light: PrototypePaletteMode
  dark: PrototypePaletteMode
}

export interface StoredPrototypePalette extends PrototypePaletteDefinition {
  createdAt: string
}

export type PrototypePaletteParseResult =
  | { ok: true, data: PrototypePaletteDefinition }
  | { ok: false, errors: string[] }

const HEX_COLOR_PATTERN = /^#(?:[0-9a-f]{6})$/i
const LIGHT_ACCENT_STEP: ColorScaleStep = '600'
const DARK_ACCENT_STEP: ColorScaleStep = '300'

const TEMPLATE_PALETTE = {
  name: 'Signal Slate',
  description: 'Neutral operations shell with cool blue support accents.',
  light: {
    colors: {
      primary: {
        50: '#f4f7fb',
        100: '#e8eef7',
        200: '#d0ddef',
        300: '#adc4e3',
        400: '#7ea1d0',
        500: '#5d84bf',
        600: '#4769a5',
        700: '#3a5586',
        800: '#33476d',
        900: '#2d3d5b',
        950: '#1f273c'
      },
      secondary: {
        50: '#f7f7f8',
        100: '#efeff1',
        200: '#dedee3',
        300: '#c4c5cd',
        400: '#9ea1ad',
        500: '#7a7d89',
        600: '#5e6270',
        700: '#4a4d58',
        800: '#3f424a',
        900: '#373940',
        950: '#222328'
      },
      success: {
        50: '#effbf2',
        100: '#d9f6df',
        200: '#b7ecc4',
        300: '#86d89b',
        400: '#56be74',
        500: '#389f58',
        600: '#2a8045',
        700: '#25653a',
        800: '#215130',
        900: '#1d4329',
        950: '#0d2515'
      },
      info: {
        50: '#eff9ff',
        100: '#def2ff',
        200: '#b6e7ff',
        300: '#75d4ff',
        400: '#2db8f7',
        500: '#0996d1',
        600: '#0a77ad',
        700: '#0e608b',
        800: '#124f71',
        900: '#15435f',
        950: '#0d293d'
      },
      warning: {
        50: '#fff8eb',
        100: '#ffedc6',
        200: '#ffda88',
        300: '#ffc14a',
        400: '#f2a31f',
        500: '#d98710',
        600: '#bc680c',
        700: '#964d0d',
        800: '#7a3f12',
        900: '#663513',
        950: '#3a1907'
      },
      error: {
        50: '#fff1f2',
        100: '#ffe1e2',
        200: '#ffc8cb',
        300: '#ffa1a7',
        400: '#fe6f7a',
        500: '#f04356',
        600: '#d4213e',
        700: '#b21b35',
        800: '#951a30',
        900: '#7f1b2d',
        950: '#460b16'
      },
      neutral: {
        50: '#f7f8f9',
        100: '#eef0f2',
        200: '#d9dde2',
        300: '#bcc3cc',
        400: '#98a2ae',
        500: '#76818d',
        600: '#5d6874',
        700: '#4c5560',
        800: '#41464f',
        900: '#393d44',
        950: '#23262b'
      }
    },
    ui: {
      textDimmed: '#98a2ae',
      textMuted: '#76818d',
      textToned: '#4c5560',
      text: '#2a2d32',
      textHighlighted: '#15171a',
      textInverted: '#f7f8f9',
      bg: '#ffffff',
      bgMuted: '#f4f6f8',
      bgElevated: '#ffffff',
      bgAccented: '#eceff3',
      bgInverted: '#15171a',
      border: '#d9dde2',
      borderMuted: '#eceff3',
      borderAccented: '#c2c8d0',
      borderInverted: '#15171a'
    }
  },
  dark: {
    colors: {
      primary: {
        50: '#f2f6fb',
        100: '#dfe8f6',
        200: '#c3d6ee',
        300: '#9cbee3',
        400: '#739dce',
        500: '#5a84bc',
        600: '#4669a0',
        700: '#395581',
        800: '#314669',
        900: '#2c3d58',
        950: '#1f283a'
      },
      secondary: {
        50: '#f7f7f8',
        100: '#efeff1',
        200: '#d7d8dc',
        300: '#b6b8c1',
        400: '#90939f',
        500: '#70737f',
        600: '#575a66',
        700: '#454851',
        800: '#33353c',
        900: '#23252b',
        950: '#131418'
      },
      success: {
        50: '#effbf2',
        100: '#d9f6df',
        200: '#b7ecc4',
        300: '#89d9a0',
        400: '#5ec47a',
        500: '#43ab63',
        600: '#31864b',
        700: '#26683b',
        800: '#205330',
        900: '#1c4429',
        950: '#0d2615'
      },
      info: {
        50: '#eff8ff',
        100: '#dff1ff',
        200: '#b8e6ff',
        300: '#80d7ff',
        400: '#3fc0ff',
        500: '#159fdc',
        600: '#137fb3',
        700: '#13668f',
        800: '#145271',
        900: '#15445d',
        950: '#0d2a3c'
      },
      warning: {
        50: '#fff8eb',
        100: '#ffedc6',
        200: '#ffda88',
        300: '#ffc85d',
        400: '#f5ae2f',
        500: '#dd9016',
        600: '#be700f',
        700: '#98550f',
        800: '#7b4512',
        900: '#663913',
        950: '#381c07'
      },
      error: {
        50: '#fff1f2',
        100: '#ffe1e2',
        200: '#ffc8cb',
        300: '#ffa7ae',
        400: '#ff7e89',
        500: '#f65667',
        600: '#dc334d',
        700: '#b9243d',
        800: '#9a2137',
        900: '#831f31',
        950: '#490d18'
      },
      neutral: {
        50: '#f7f8f9',
        100: '#eef0f2',
        200: '#d7dbe0',
        300: '#b7bec7',
        400: '#929ca8',
        500: '#707a86',
        600: '#585f6a',
        700: '#444952',
        800: '#31353c',
        900: '#202328',
        950: '#111316'
      }
    },
    ui: {
      textDimmed: '#8d99a6',
      textMuted: '#bcc6d0',
      textToned: '#c1c8d1',
      text: '#e9edf2',
      textHighlighted: '#ffffff',
      textInverted: '#121417',
      bg: '#1c1f24',
      bgMuted: '#0f1114',
      bgElevated: '#252930',
      bgAccented: '#343942',
      bgInverted: '#f7f8f9',
      border: '#31363f',
      borderMuted: '#1e2127',
      borderAccented: '#424853',
      borderInverted: '#f7f8f9'
    }
  }
} as const

export const PROTOTYPE_COLOR_PALETTE_TEMPLATE = JSON.stringify(TEMPLATE_PALETTE, null, 2)

export const CUSTOM_PALETTE_CSS_VARIABLE_NAMES = [
  ...SEMANTIC_COLOR_KEYS.flatMap(color =>
    COLOR_SCALE_STEPS.map(step => `--color-ca-${color}-${step}`)
  ),
  '--ui-primary',
  '--ui-secondary',
  '--ui-success',
  '--ui-info',
  '--ui-warning',
  '--ui-error',
  ...UI_TOKEN_KEYS.map(token => `--ui-${camelToKebab(token)}`)
]

function camelToKebab(value: string) {
  return value.replace(/[A-Z]/g, character => `-${character.toLowerCase()}`)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && HEX_COLOR_PATTERN.test(value.trim())
}

function normalizeColor(value: unknown, path: string, errors: string[]) {
  if (!isHexColor(value)) {
    errors.push(`${path} must be a 6-digit hex color like #1f2937.`)
    return '#000000'
  }

  return value.trim().toLowerCase()
}

function normalizeScale(value: unknown, path: string, errors: string[]): PrototypeColorScale {
  if (!isRecord(value)) {
    errors.push(`${path} must be an object with 50-950 color steps.`)
  }

  const source = isRecord(value) ? value : {}
  const scale = {} as PrototypeColorScale

  for (const step of COLOR_SCALE_STEPS) {
    scale[step] = normalizeColor(source[step], `${path}.${step}`, errors)
  }

  return scale
}

function normalizeSemanticColors(
  value: unknown,
  path: string,
  errors: string[]
): PrototypeSemanticColors {
  if (!isRecord(value)) {
    errors.push(`${path} must be an object with semantic color groups.`)
  }

  const source = isRecord(value) ? value : {}
  const colors = {} as PrototypeSemanticColors

  for (const key of SEMANTIC_COLOR_KEYS) {
    colors[key] = normalizeScale(source[key], `${path}.${key}`, errors)
  }

  return colors
}

function normalizeUiTokens(value: unknown, path: string, errors: string[]): PrototypeUiTokens {
  if (!isRecord(value)) {
    errors.push(`${path} must be an object with UI surface tokens.`)
  }

  const source = isRecord(value) ? value : {}
  const tokens = {} as PrototypeUiTokens

  for (const key of UI_TOKEN_KEYS) {
    tokens[key] = normalizeColor(source[key], `${path}.${key}`, errors)
  }

  return tokens
}

function normalizeMode(value: unknown, path: string, errors: string[]): PrototypePaletteMode {
  if (!isRecord(value)) {
    errors.push(`${path} must be an object with colors and ui sections.`)
  }

  const source = isRecord(value) ? value : {}

  return {
    colors: normalizeSemanticColors(source.colors, `${path}.colors`, errors),
    ui: normalizeUiTokens(source.ui, `${path}.ui`, errors)
  }
}

function normalizeDefinition(value: unknown) {
  const errors: string[] = []

  if (!isRecord(value)) {
    return {
      errors: ['Palette JSON must be a single object.']
    }
  }

  const rawName = typeof value.name === 'string' ? value.name.trim() : ''
  const rawKey = typeof value.key === 'string' ? value.key.trim() : ''
  const name = rawName
  const key = slugifyPaletteKey(rawKey || rawName)
  const description = typeof value.description === 'string'
    ? value.description.trim()
    : ''

  if (!name) {
    errors.push('name is required and is shown in the prototype menu.')
  }

  if (!key) {
    errors.push('key could not be generated. Use letters, numbers, or hyphens.')
  }

  const light = normalizeMode(value.light, 'light', errors)
  const dark = normalizeMode(value.dark, 'dark', errors)

  if (errors.length) {
    return { errors }
  }

  return {
    data: {
      key,
      name,
      description: description || 'Custom local prototype palette.',
      light,
      dark
    } satisfies PrototypePaletteDefinition,
    errors
  }
}

export function slugifyPaletteKey(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function parsePrototypePaletteJson(
  raw: string,
  existingKeys: string[] = []
): PrototypePaletteParseResult {
  const trimmed = raw.trim()

  if (!trimmed) {
    return {
      ok: false,
      errors: ['Paste a palette JSON object to preview it.']
    }
  }

  let parsed: unknown

  try {
    parsed = JSON.parse(trimmed)
  } catch {
    return {
      ok: false,
      errors: ['JSON is invalid. Paste a valid object before saving.']
    }
  }

  const normalized = normalizeDefinition(parsed)

  if (!normalized.data) {
    return { ok: false, errors: normalized.errors }
  }

  if (existingKeys.includes(normalized.data.key)) {
    return {
      ok: false,
      errors: [
        `Palette key "${normalized.data.key}" already exists. Change the name or provide a different key.`
      ]
    }
  }

  return {
    ok: true,
    data: normalized.data
  }
}

export function parseStoredPrototypePalettes(
  raw: string,
  reservedKeys: string[] = []
): StoredPrototypePalette[] {
  let parsed: unknown

  try {
    parsed = JSON.parse(raw)
  } catch {
    return []
  }

  if (!Array.isArray(parsed)) {
    return []
  }

  const seenKeys = new Set(reservedKeys)
  const palettes: StoredPrototypePalette[] = []

  for (const item of parsed) {
    const normalized = normalizeDefinition(item)

    if (!normalized.data || seenKeys.has(normalized.data.key)) {
      continue
    }

    const createdAt = isRecord(item) && typeof item.createdAt === 'string'
      ? item.createdAt
      : new Date().toISOString()

    seenKeys.add(normalized.data.key)
    palettes.push({
      ...normalized.data,
      createdAt
    })
  }

  return palettes
}

export function toStoredPrototypePalette(
  palette: PrototypePaletteDefinition
): StoredPrototypePalette {
  return {
    ...palette,
    createdAt: new Date().toISOString()
  }
}

export function getPrototypePaletteSwatches(
  palette: PrototypePaletteDefinition | StoredPrototypePalette
) {
  return [
    palette.light.ui.bg,
    palette.light.colors.primary['500'],
    palette.light.colors.secondary['500'],
    palette.dark.ui.bg
  ]
}

export function toThemePaletteOption(
  palette: PrototypePaletteDefinition | StoredPrototypePalette
): ThemePaletteOption {
  return {
    key: palette.key,
    label: palette.name,
    description: palette.description,
    swatches: getPrototypePaletteSwatches(palette),
    source: 'custom'
  }
}

export function getModeAccentStep(isDark: boolean): ColorScaleStep {
  return isDark ? DARK_ACCENT_STEP : LIGHT_ACCENT_STEP
}

export function buildPrototypePaletteCssVariables(
  palette: PrototypePaletteDefinition | StoredPrototypePalette,
  isDark: boolean
) {
  const mode = isDark ? palette.dark : palette.light
  const accentStep = getModeAccentStep(isDark)
  const cssVariables: Record<string, string> = {
    '--ui-primary': mode.colors.primary[accentStep],
    '--ui-secondary': mode.colors.secondary[accentStep],
    '--ui-success': mode.colors.success[accentStep],
    '--ui-info': mode.colors.info[accentStep],
    '--ui-warning': mode.colors.warning[accentStep],
    '--ui-error': mode.colors.error[accentStep]
  }

  for (const color of SEMANTIC_COLOR_KEYS) {
    for (const step of COLOR_SCALE_STEPS) {
      cssVariables[`--color-ca-${color}-${step}`] = mode.colors[color][step]
    }
  }

  for (const token of UI_TOKEN_KEYS) {
    cssVariables[`--ui-${camelToKebab(token)}`] = mode.ui[token]
  }

  return cssVariables
}
