<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { AppRole } from '~/constants/access-control'
import { DEFAULT_COLOR_PALETTE } from '~/constants/color-palettes'
import { prototypeThemeAccounts as fakeAccounts } from '~/data/prototype-theme-demo'

const buttonSize = 44
const margin = 16
const menuWidth = 352
const menuHeight = 420
const menuGap = 10
const storageKey = 'coloagents-theme-button-position'

type ThemeButtonEdge = 'left' | 'right' | 'top' | 'bottom'
type PrototypeMenuRole = Exclude<AppRole, 'admin'>

const buttonRef = ref<HTMLElement | null>(null)
const menuRef = ref<HTMLElement | null>(null)
const isMounted = ref(false)
const isOpen = ref(false)
const isRoleSelectOpen = ref(false)
const isPaletteSelectOpen = ref(false)
const viewport = ref({ width: 1280, height: 720 })
const position = ref({ x: 24, y: 24 })
const attachedEdge = ref<ThemeButtonEdge>('right')
const menuSize = ref({ width: menuWidth, height: menuHeight })
let menuResizeObserver: ResizeObserver | undefined

const drag = {
  pointerId: -1,
  startX: 0,
  startY: 0,
  originX: 0,
  originY: 0,
  moved: false
}

const {
  builtinPalettes,
  customPalettes,
  activePalette,
  activePaletteMeta,
  isDark,
  setPalette
} = useThemePalette()
const { deleteCustomPalette } = usePrototypeColorPalettes()
const {
  roles,
  activeRole,
  activeRoleMeta,
  setRole
} = usePrototypeRole()
const {
  buttonRadiusOptions,
  activeButtonRadius,
  activeButtonRadiusMeta,
  setButtonRadius
} = usePrototypeButtonRadius()

const route = useRoute()

function fastForwardOrder() {
  const { runAutomation } = useOrderAutomation()
  isOpen.value = false
  runAutomation()
}

function getProfilePreset(role: AppRole) {
  return fakeAccounts.find(account => account.role === role) ?? null
}

const roleItems = computed(() => {
  return roles.map(role => ({
    label: role.label,
    description: getProfilePreset(role.key)
      ? `${getProfilePreset(role.key)?.name} · ${getProfilePreset(role.key)?.detail}`
      : role.description,
    value: role.key,
    icon: 'i-lucide-user-round'
  }))
})

const activeProfilePreset = computed(() => {
  return getProfilePreset(activeRole.value)
})

const paletteItems = computed(() => {
  const builtInGroup = [
    { type: 'label', label: 'Built-in palettes', key: '__builtin-group' },
    ...builtinPalettes.value.map(palette => ({
      key: palette.key,
      label: palette.label,
      description: palette.description,
      swatches: palette.swatches,
      source: palette.source
    }))
  ]

  if (!customPalettes.value.length) {
    return [builtInGroup]
  }

  return [
    builtInGroup,
    [
      { type: 'label', label: 'Custom palettes', key: '__custom-group' },
      ...customPalettes.value.map(palette => ({
        key: palette.key,
        label: palette.label,
        description: palette.description,
        swatches: palette.swatches,
        source: palette.source
      }))
    ]
  ]
})

const selectedRole = computed<PrototypeMenuRole>({
  get() {
    return activeRole.value as PrototypeMenuRole
  },
  set(value) {
    void selectRole(value)
  }
})

const selectedPalette = computed<string>({
  get() {
    return activePalette.value
  },
  set(value) {
    selectPalette(value)
  }
})

const selectedButtonRadiusStep = computed({
  get() {
    const index = buttonRadiusOptions.findIndex(option => option.key === activeButtonRadius.value)

    return index === -1 ? 1 : index
  },
  set(value: number) {
    const option = buttonRadiusOptions[value] ?? buttonRadiusOptions[1]

    setButtonRadius(option.key)
  }
})

const buttonStyle = computed(() => ({
  left: `${position.value.x}px`,
  top: `${position.value.y}px`
}))

const menuStyle = computed(() => {
  const size = menuSize.value
  const centerX = position.value.x + buttonSize / 2
  const centerY = position.value.y + buttonSize / 2
  let left = position.value.x
  let top = position.value.y

  if (attachedEdge.value === 'left') {
    left = position.value.x + buttonSize + menuGap
    top = centerY - size.height / 2
  } else if (attachedEdge.value === 'right') {
    left = position.value.x - size.width - menuGap
    top = centerY - size.height / 2
  } else if (attachedEdge.value === 'top') {
    left = centerX - size.width / 2
    top = position.value.y + buttonSize + menuGap
  } else {
    left = centerX - size.width / 2
    top = position.value.y - size.height - menuGap
  }

  return {
    left: `${clamp(left, margin, viewport.value.width - size.width - margin)}px`,
    top: `${clamp(top, margin, viewport.value.height - size.height - margin)}px`
  }
})

const menuCardClass = computed(() => {
  if (attachedEdge.value === 'left') {
    return 'origin-left'
  }

  if (attachedEdge.value === 'right') {
    return 'origin-right'
  }

  if (attachedEdge.value === 'top') {
    return 'origin-top'
  }

  return 'origin-bottom'
})

const menuTransition = computed(() => {
  const offsetClass = attachedEdge.value === 'left'
    ? '-translate-x-2'
    : attachedEdge.value === 'right'
      ? 'translate-x-2'
      : attachedEdge.value === 'top'
        ? '-translate-y-2'
        : 'translate-y-2'

  return {
    enterActiveClass: 'transition duration-200 ease-out',
    enterFromClass: `${offsetClass} scale-95 opacity-0`,
    enterToClass: 'translate-x-0 translate-y-0 scale-100 opacity-100',
    leaveActiveClass: 'transition duration-150 ease-in',
    leaveFromClass: 'translate-x-0 translate-y-0 scale-100 opacity-100',
    leaveToClass: `${offsetClass} scale-95 opacity-0`
  }
})

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), Math.max(min, max))
}

function updateViewport() {
  viewport.value = {
    width: window.innerWidth,
    height: window.innerHeight
  }
  position.value = snapPositionToEdge(position.value, attachedEdge.value)
}

function clampPosition(next: { x: number, y: number }) {
  return {
    x: clamp(next.x, margin, viewport.value.width - buttonSize - margin),
    y: clamp(next.y, margin, viewport.value.height - buttonSize - margin)
  }
}

function isThemeButtonEdge(value: unknown): value is ThemeButtonEdge {
  return value === 'left' || value === 'right' || value === 'top' || value === 'bottom'
}

function snapPositionToEdge(next: { x: number, y: number }, edge: ThemeButtonEdge) {
  const clamped = clampPosition(next)

  if (edge === 'left') {
    return clampPosition({ ...clamped, x: margin })
  }

  if (edge === 'right') {
    return clampPosition({ ...clamped, x: viewport.value.width - buttonSize - margin })
  }

  if (edge === 'top') {
    return clampPosition({ ...clamped, y: margin })
  }

  return clampPosition({ ...clamped, y: viewport.value.height - buttonSize - margin })
}

function snapPositionToNearestEdge(next: { x: number, y: number }) {
  const clamped = clampPosition(next)
  const distances: Record<ThemeButtonEdge, number> = {
    left: clamped.x - margin,
    right: viewport.value.width - buttonSize - margin - clamped.x,
    top: clamped.y - margin,
    bottom: viewport.value.height - buttonSize - margin - clamped.y
  }
  const nearestEdge = (Object.keys(distances) as ThemeButtonEdge[]).reduce((closest, edge) => {
    return distances[edge] < distances[closest] ? edge : closest
  }, 'right')

  return {
    edge: nearestEdge,
    position: snapPositionToEdge(clamped, nearestEdge)
  }
}

function loadPosition() {
  const stored = window.localStorage.getItem(storageKey)

  if (stored) {
    try {
      const parsed = JSON.parse(stored) as { edge?: unknown, x?: number, y?: number }

      if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
        const nextEdge = isThemeButtonEdge(parsed.edge)
          ? parsed.edge
          : snapPositionToNearestEdge({ x: parsed.x, y: parsed.y }).edge

        attachedEdge.value = nextEdge
        position.value = snapPositionToEdge({ x: parsed.x, y: parsed.y }, nextEdge)
        return
      }
    } catch {
      window.localStorage.removeItem(storageKey)
    }
  }

  position.value = clampPosition({
    x: viewport.value.width - buttonSize - 24,
    y: viewport.value.height - buttonSize - 24
  })
  attachedEdge.value = 'right'
  position.value = snapPositionToEdge(position.value, attachedEdge.value)
}

function savePosition() {
  window.localStorage.setItem(storageKey, JSON.stringify({
    ...position.value,
    edge: attachedEdge.value
  }))
}

function updateMenuSize() {
  if (!menuRef.value) {
    return
  }

  const rect = menuRef.value.getBoundingClientRect()

  menuSize.value = {
    width: rect.width || menuWidth,
    height: rect.height || menuHeight
  }
}

function disconnectMenuObserver() {
  menuResizeObserver?.disconnect()
  menuResizeObserver = undefined
}

function onPointerDown(event: PointerEvent) {
  if (event.button !== 0) {
    return
  }

  drag.pointerId = event.pointerId
  drag.startX = event.clientX
  drag.startY = event.clientY
  drag.originX = position.value.x
  drag.originY = position.value.y
  drag.moved = false
  buttonRef.value?.setPointerCapture(event.pointerId)
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp, { once: true })
}

function onPointerMove(event: PointerEvent) {
  if (event.pointerId !== drag.pointerId) {
    return
  }

  const deltaX = event.clientX - drag.startX
  const deltaY = event.clientY - drag.startY

  if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) {
    drag.moved = true
    isOpen.value = false
  }

  if (!drag.moved) {
    return
  }

  position.value = clampPosition({
    x: drag.originX + deltaX,
    y: drag.originY + deltaY
  })
}

function onPointerUp(event: PointerEvent) {
  if (event.pointerId !== drag.pointerId) {
    return
  }

  buttonRef.value?.releasePointerCapture(event.pointerId)
  window.removeEventListener('pointermove', onPointerMove)

  if (drag.moved) {
    const snapped = snapPositionToNearestEdge(position.value)

    attachedEdge.value = snapped.edge
    position.value = snapped.position
    savePosition()
  }

  drag.pointerId = -1
}

function onButtonClick(event: MouseEvent) {
  if (drag.moved) {
    event.preventDefault()
    event.stopPropagation()
    window.setTimeout(() => {
      drag.moved = false
    })
    return
  }

  isOpen.value = !isOpen.value
}

function onDocumentPointerDown(event: PointerEvent) {
  if (!isOpen.value) {
    return
  }

  const target = event.target as Node

  if (buttonRef.value?.contains(target) || menuRef.value?.contains(target)) {
    return
  }

  isOpen.value = false
}

function selectPalette(palette: string) {
  setPalette(palette)
}

async function selectRole(role: PrototypeMenuRole) {
  await setRole(role)
}

async function openPaletteStudio() {
  isOpen.value = false
  await navigateTo(versionPath('/prototype/color-palette'))
}

function removeCustomPalette(key: string) {
  deleteCustomPalette(key)

  if (activePalette.value === key) {
    setPalette(DEFAULT_COLOR_PALETTE)
  }
}

function onRoleSelectOpenChange(open: boolean) {
  isRoleSelectOpen.value = open
}

function onPaletteSelectOpenChange(open: boolean) {
  isPaletteSelectOpen.value = open
}

watch(isOpen, async open => {
  disconnectMenuObserver()

  if (!open) {
    isRoleSelectOpen.value = false
    isPaletteSelectOpen.value = false
    return
  }

  await nextTick()
  updateMenuSize()

  if (!menuRef.value || typeof ResizeObserver === 'undefined') {
    return
  }

  menuResizeObserver = new ResizeObserver(() => {
    updateMenuSize()
  })
  menuResizeObserver.observe(menuRef.value)
})

onMounted(() => {
  isMounted.value = true
  updateViewport()
  loadPosition()
  window.addEventListener('resize', updateViewport)
  window.addEventListener('pointerdown', onDocumentPointerDown)
})

onBeforeUnmount(() => {
  disconnectMenuObserver()
  window.removeEventListener('resize', updateViewport)
  window.removeEventListener('pointerdown', onDocumentPointerDown)
  window.removeEventListener('pointermove', onPointerMove)
})
</script>

<template>
  <ClientOnly>
    <div
      v-if="isMounted"
      ref="buttonRef"
      class="fixed z-[2147483647] touch-none select-none"
      :style="buttonStyle"
      @click="onButtonClick"
      @pointerdown="onPointerDown"
    >
      <UButton
        :aria-expanded="isOpen"
        aria-label="Open prototype settings"
        class="h-11 w-11 cursor-grab rounded-lg shadow-lg transition-transform duration-200 active:cursor-grabbing"
        :class="isOpen ? 'scale-[1.03]' : ''"
        color="primary"
        icon="i-lucide-settings-2"
        size="xl"
        square
        :ui="{
          leadingIcon: ['transition-transform duration-200', isOpen ? 'rotate-45' : 'rotate-0'].join(' ')
        }"
      />
    </div>

    <Transition v-bind="menuTransition">
      <div
        v-if="isMounted && isOpen"
        ref="menuRef"
        class="fixed z-[2147483647] w-[22rem] max-w-[calc(100vw-2rem)] max-h-[min(32rem,calc(100vh-2rem))] overflow-auto"
        :style="menuStyle"
      >
        <UCard
          class="w-full overflow-visible border border-default shadow-2xl"
          :class="menuCardClass"
          :ui="{
            body: 'space-y-4',
            header: 'flex items-start justify-between gap-4',
            footer: 'flex items-center justify-between gap-3'
          }"
        >
          <template #header>
            <div>
              <p class="text-sm font-semibold text-highlighted">
                Prototype settings
              </p>

            </div>

            <div class="flex shrink-0 items-center gap-2">
              <UBadge
                color="neutral"
                variant="subtle"
              >
                {{ activeRoleMeta.label }}
              </UBadge>

              <UBadge
                color="primary"
                variant="subtle"
              >
                {{ activePaletteMeta.label }}
              </UBadge>
            </div>
          </template>
          <!-- Fast Forward Order -->
          <div
            class="relative rounded-xl border border-default bg-muted/50 p-4"
            :class="isRoleSelectOpen || isPaletteSelectOpen ? 'z-0' : 'z-10'"
          >
            <div class="flex items-center justify-between gap-4">
              <div>
                <p class="text-sm font-medium text-highlighted">
                  Auto-fill the V1 order flow.
                </p>
                <p class="mt-0.5 text-xs text-dimmed">
                </p>
              </div>

              <UButton
                color="primary"
                label="Run"
                size="xs"
                icon="i-lucide-fast-forward"
                @click="fastForwardOrder"
              />
            </div>
          </div>

          <div
            class="relative rounded-xl border border-default bg-default/70 p-4"
            :class="isRoleSelectOpen ? 'z-30' : 'z-0'"
          >
            <UFormField label="Role">
              <USelectMenu
                v-model="selectedRole"
                class="mt-3 w-full"
                :content="{ sideOffset: 8, collisionPadding: 16 }"
                :items="roleItems"
                label-key="label"
                :portal="false"
                :search-input="false"
                size="lg"
                :ui="{
                  content: 'z-40'
                }"
                value-key="value"
                variant="subtle"
                @update:open="onRoleSelectOpenChange"
              />
            </UFormField>

            <div
              v-if="activeProfilePreset"
              class="mt-4 rounded-lg border border-default bg-muted/45 p-3"
            >
              <p class="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                Active profile preset
              </p>
              <p class="mt-2 text-sm font-semibold text-highlighted">
                {{ activeProfilePreset.name }}
              </p>
              <p class="mt-1 text-xs leading-5 text-muted">
                {{ activeProfilePreset.detail }}
              </p>

            </div>
          </div>

          <div
            class="relative rounded-xl border border-default bg-default/70 p-4"
            :class="isRoleSelectOpen ? 'z-0' : isPaletteSelectOpen ? 'z-20' : 'z-0'"
          >
            <UFormField label="Color palette">
              <USelectMenu
                v-model="selectedPalette"
                class="mt-3 w-full"
                :content="{ sideOffset: 8, collisionPadding: 16 }"
                :items="paletteItems"
                label-key="label"
                :portal="false"
                :search-input="false"
                size="lg"
                :ui="{
                  base: 'min-h-12',
                  content: 'z-40'
                }"
                value-key="key"
                variant="subtle"
                @update:open="onPaletteSelectOpenChange"
              >
                <template #leading>
                  <span class="flex shrink-0 overflow-hidden rounded-md border border-default">
                    <span
                      v-for="swatch in activePaletteMeta.swatches"
                      :key="swatch"
                      class="h-5 w-10"
                      :style="{ backgroundColor: swatch }"
                    />
                  </span>
                </template>

                <template #item-leading="{ item }">
                  <span
                    v-if="'swatches' in item && item.swatches"
                    class="flex shrink-0 overflow-hidden rounded-md border border-default"
                  >
                    <span
                      v-for="swatch in item.swatches"
                      :key="swatch"
                      class="h-6 w-3.5"
                      :style="{ backgroundColor: swatch }"
                    />
                  </span>
                </template>
              </USelectMenu>
            </UFormField>

            <div class="mt-4 flex items-center justify-between gap-3 rounded-lg border border-default bg-muted/45 p-3">
              <div>
                <p class="text-sm font-medium text-highlighted">
                  Palette studio
                </p>

              </div>

              <UButton
                color="neutral"
                icon="i-lucide-swatch-book"
                label="Open"
                size="sm"
                variant="soft"
                @click="openPaletteStudio"
              />
            </div>

            <div
              v-if="customPalettes.length"
              class="mt-4 rounded-lg border border-default bg-muted/45 p-3"
            >
              <div class="flex items-center justify-between gap-3">
                <div>
                  <p class="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                    Custom palettes
                  </p>
                  <p class="mt-1 text-xs text-dimmed">
                    Saved only on this device.
                  </p>
                </div>

                <UBadge
                  color="neutral"
                  variant="subtle"
                >
                  {{ customPalettes.length }}
                </UBadge>
              </div>

              <div class="mt-3 space-y-2">
                <div
                  v-for="palette in customPalettes"
                  :key="palette.key"
                  class="flex items-center justify-between gap-3 rounded-lg border border-default bg-default/80 px-3 py-2.5"
                >
                  <div class="flex min-w-0 items-center gap-3">
                    <span class="flex shrink-0 overflow-hidden rounded-md border border-default">
                      <span
                        v-for="swatch in palette.swatches"
                        :key="swatch"
                        class="h-6 w-4"
                        :style="{ backgroundColor: swatch }"
                      />
                    </span>

                    <div class="min-w-0">
                      <p class="truncate text-sm font-medium text-highlighted">
                        {{ palette.label }}
                      </p>
                      <p class="truncate text-[11px] text-muted">
                        {{ palette.key }}
                      </p>
                    </div>
                  </div>

                  <div class="flex items-center gap-1">
                    <UBadge
                      v-if="activePalette === palette.key"
                      color="primary"
                      size="sm"
                      variant="subtle"
                    >
                      Active
                    </UBadge>

                    <UButton
                      aria-label="Delete custom palette"
                      color="error"
                      icon="i-lucide-trash-2"
                      size="xs"
                      square
                      variant="ghost"
                      @click.stop="removeCustomPalette(palette.key)"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            class="relative rounded-xl border border-default bg-muted/50 p-4"
            :class="isRoleSelectOpen || isPaletteSelectOpen ? 'z-0' : 'z-10'"
          >
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="text-sm font-medium text-highlighted">
                  Button radius
                </p>

              </div>

              <UBadge
                color="neutral"
                variant="subtle"
              >
                {{ activeButtonRadiusMeta.label }}
              </UBadge>
            </div>

            <div class="mt-4">
              <input
                v-model.number="selectedButtonRadiusStep"
                class="h-2 w-full cursor-pointer appearance-none rounded-full bg-default accent-primary"
                :max="buttonRadiusOptions.length - 1"
                min="0"
                step="1"
                type="range"
              >

              <div class="mt-3 grid grid-cols-3 gap-2">
                <button
                  v-for="(option, index) in buttonRadiusOptions"
                  :key="option.key"
                  class="rounded-lg border px-2 py-2 text-center text-[11px] font-medium transition"
                  :class="selectedButtonRadiusStep === index
                    ? 'border-primary/35 bg-primary/10 text-primary'
                    : 'border-default bg-default/75 text-muted hover:bg-default'"
                  type="button"
                  @click="selectedButtonRadiusStep = index"
                >
                  {{ option.label }}
                </button>
              </div>
            </div>
          </div>

          <div
            class="relative rounded-xl border border-default bg-muted/50 p-4"
            :class="isRoleSelectOpen || isPaletteSelectOpen ? 'z-0' : 'z-10'"
          >
            <div class="flex items-center justify-between gap-4">
              <div>
                <p class="text-sm font-medium text-highlighted">
                  Dark mode
                </p>

              </div>

              <USwitch
                v-model="isDark"
                checked-icon="i-lucide-moon"
                unchecked-icon="i-lucide-sun"
                color="primary"
              />
            </div>
          </div>


          <template #footer>
            <p class="text-xs text-muted">
              Drag the button to move the menu anchor.
            </p>

            <UButton
              color="neutral"
              label="Close"
              size="xs"
              variant="ghost"
              @click="isOpen = false"
            />
          </template>
        </UCard>
      </div>
    </Transition>
  </ClientOnly>
</template>
