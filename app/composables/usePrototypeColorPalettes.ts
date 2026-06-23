import { computed } from 'vue'
import { COLOR_PALETTE_KEYS } from '~/constants/color-palettes'
import {
  CUSTOM_COLOR_PALETTE_STORAGE_KEY,
  parseStoredPrototypePalettes,
  toStoredPrototypePalette,
  toThemePaletteOption,
  type PrototypePaletteDefinition
} from '~/constants/prototype-color-palettes'

export function usePrototypeColorPalettes() {
  const customPaletteState = useState('prototype-custom-palettes', () => {
    return [] as ReturnType<typeof parseStoredPrototypePalettes>
  })
  const isLoaded = useState('prototype-custom-palettes-loaded', () => false)

  function persist() {
    if (!import.meta.client) {
      return
    }

    window.localStorage.setItem(
      CUSTOM_COLOR_PALETTE_STORAGE_KEY,
      JSON.stringify(customPaletteState.value)
    )
  }

  function loadCustomPalettes() {
    if (!import.meta.client || isLoaded.value) {
      return
    }

    const raw = window.localStorage.getItem(CUSTOM_COLOR_PALETTE_STORAGE_KEY)

    customPaletteState.value = raw
      ? parseStoredPrototypePalettes(raw, COLOR_PALETTE_KEYS)
      : []
    isLoaded.value = true
  }

  function saveCustomPalette(palette: PrototypePaletteDefinition) {
    loadCustomPalettes()
    const storedPalette = toStoredPrototypePalette(palette)

    customPaletteState.value = [
      storedPalette,
      ...customPaletteState.value.filter(entry => entry.key !== palette.key)
    ]

    persist()

    return storedPalette
  }

  function deleteCustomPalette(key: string) {
    loadCustomPalettes()

    customPaletteState.value = customPaletteState.value.filter(
      palette => palette.key !== key
    )

    persist()
  }

  function findCustomPalette(key: string) {
    loadCustomPalettes()
    return customPaletteState.value.find(palette => palette.key === key) ?? null
  }

  if (import.meta.client) {
    loadCustomPalettes()
  }

  return {
    areCustomPalettesLoaded: computed(() => isLoaded.value),
    customPaletteDefinitions: computed(() => customPaletteState.value),
    customPalettes: computed(() => {
      return customPaletteState.value.map(toThemePaletteOption)
    }),
    loadCustomPalettes,
    saveCustomPalette,
    deleteCustomPalette,
    findCustomPalette
  }
}
