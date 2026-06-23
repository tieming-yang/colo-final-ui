import { computed, onMounted, watch } from 'vue'

export type PrototypeButtonRadius = 'square' | 'default' | 'capsule'

const BUTTON_RADIUS_STORAGE_KEY = 'coloagents-button-radius'

const BUTTON_RADIUS_OPTIONS = [
  { key: 'square', label: 'Square', value: '0.18rem' },
  { key: 'default', label: 'Default', value: '0.375rem' },
  { key: 'capsule', label: 'Capsule', value: '9999px' }
] as const

let buttonRadiusTransitionTimer: number | undefined

export function usePrototypeButtonRadius() {
  const buttonRadiusCookie = useCookie<PrototypeButtonRadius>(BUTTON_RADIUS_STORAGE_KEY, {
    default: () => 'default',
    sameSite: 'lax'
  })

  const activeButtonRadius = computed<PrototypeButtonRadius>({
    get() {
      return BUTTON_RADIUS_OPTIONS.some(option => option.key === buttonRadiusCookie.value)
        ? buttonRadiusCookie.value
        : 'default'
    },
    set(value) {
      buttonRadiusCookie.value = value
    }
  })

  const activeButtonRadiusMeta = computed(() => {
    return BUTTON_RADIUS_OPTIONS.find(option => option.key === activeButtonRadius.value) ?? BUTTON_RADIUS_OPTIONS[1]
  })

  function applyButtonRadius(radius: PrototypeButtonRadius) {
    if (!import.meta.client) {
      return
    }

    const option = BUTTON_RADIUS_OPTIONS.find(item => item.key === radius) ?? BUTTON_RADIUS_OPTIONS[1]
    const root = document.documentElement

    root.dataset.buttonRadius = option.key
    root.style.setProperty('--ui-control-radius', option.value)
  }

  function withRadiusTransition(change: () => void) {
    if (!import.meta.client) {
      change()
      return
    }

    const root = document.documentElement
    root.classList.add('theme-changing')
    change()

    if (buttonRadiusTransitionTimer) {
      window.clearTimeout(buttonRadiusTransitionTimer)
    }

    buttonRadiusTransitionTimer = window.setTimeout(() => {
      root.classList.remove('theme-changing')
      buttonRadiusTransitionTimer = undefined
    }, 240)
  }

  function setButtonRadius(radius: PrototypeButtonRadius) {
    withRadiusTransition(() => {
      activeButtonRadius.value = radius
      applyButtonRadius(radius)
    })
  }

  if (import.meta.client) {
    onMounted(() => {
      applyButtonRadius(activeButtonRadius.value)
    })

    watch(activeButtonRadius, radius => {
      applyButtonRadius(radius)
    })
  }

  return {
    buttonRadiusOptions: BUTTON_RADIUS_OPTIONS,
    activeButtonRadius,
    activeButtonRadiusMeta,
    setButtonRadius
  }
}
