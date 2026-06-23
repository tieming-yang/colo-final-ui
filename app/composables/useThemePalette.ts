import { computed, onMounted, watch } from 'vue'
import {
  COLOR_PALETTES,
  DEFAULT_COLOR_PALETTE,
  isColorPaletteKey
} from '~/constants/color-palettes'
import {
  buildPrototypePaletteCssVariables,
  CUSTOM_PALETTE_CSS_VARIABLE_NAMES
} from '~/constants/prototype-color-palettes'

let themeTransitionTimer: number | undefined

export function useThemePalette() {
  const paletteCookie = useCookie<string>('coloagents-palette', {
    default: () => DEFAULT_COLOR_PALETTE,
    sameSite: 'lax'
  })
  const colorMode = useColorMode()
  const {
    customPaletteDefinitions,
    customPalettes,
    findCustomPalette,
    loadCustomPalettes
  } = usePrototypeColorPalettes()

  const palettes = computed(() => {
    return [...COLOR_PALETTES, ...customPalettes.value]
  })

  const activePalette = computed<string>({
    get() {
      return typeof paletteCookie.value === 'string' && paletteCookie.value.length > 0
        ? paletteCookie.value
        : DEFAULT_COLOR_PALETTE
    },
    set(value) {
      paletteCookie.value = value
    }
  })

  const activePaletteMeta = computed(() => {
    return palettes.value.find(palette => palette.key === activePalette.value) ?? COLOR_PALETTES[0]
  })

  const isDark = computed({
    get() {
      return colorMode.value === 'dark'
    },
    set(value: boolean) {
      setColorMode(value ? 'dark' : 'light')
    }
  })

  function clearCustomPaletteVariables() {
    if (!import.meta.client) {
      return
    }

    for (const variableName of CUSTOM_PALETTE_CSS_VARIABLE_NAMES) {
      document.documentElement.style.removeProperty(variableName)
    }
  }

  function applyPaletteAttribute(palette: string) {
    if (!import.meta.client) {
      return
    }

    const root = document.documentElement
    root.dataset.palette = palette

    if (isColorPaletteKey(palette)) {
      clearCustomPaletteVariables()
      return
    }

    const customPalette = findCustomPalette(palette)

    if (!customPalette) {
      clearCustomPaletteVariables()
      return
    }

    const cssVariables = buildPrototypePaletteCssVariables(customPalette, isDark.value)

    clearCustomPaletteVariables()

    for (const [variableName, variableValue] of Object.entries(cssVariables)) {
      root.style.setProperty(variableName, variableValue)
    }
  }

  function ensureActivePalette() {
    const hasBuiltinMatch = isColorPaletteKey(activePalette.value)
    const hasCustomMatch = customPaletteDefinitions.value.some(
      palette => palette.key === activePalette.value
    )

    if (!hasBuiltinMatch && !hasCustomMatch) {
      activePalette.value = DEFAULT_COLOR_PALETTE
    }
  }

  if (import.meta.client) {
    onMounted(() => {
      loadCustomPalettes()
      ensureActivePalette()
      applyPaletteAttribute(activePalette.value)
    })

    watch(activePalette, palette => {
      applyPaletteAttribute(palette)
    })

    watch([customPaletteDefinitions, isDark], () => {
      ensureActivePalette()
      applyPaletteAttribute(activePalette.value)
    })
  }

  function withThemeTransition(change: () => void) {
    if (!import.meta.client) {
      change()
      return
    }

    const root = document.documentElement
    root.classList.add('theme-changing')
    change()

    if (themeTransitionTimer) {
      window.clearTimeout(themeTransitionTimer)
    }

    themeTransitionTimer = window.setTimeout(() => {
      root.classList.remove('theme-changing')
      themeTransitionTimer = undefined
    }, 240)
  }

  function setPalette(palette: string) {
    withThemeTransition(() => {
      activePalette.value = palette
      applyPaletteAttribute(palette)
    })
  }

  function setColorMode(mode: 'dark' | 'light') {
    withThemeTransition(() => {
      colorMode.preference = mode
    })
  }

  return {
    builtinPalettes: computed(() => COLOR_PALETTES),
    customPalettes,
    palettes,
    activePalette,
    activePaletteMeta,
    isDark,
    setPalette,
    setColorMode
  }
}
