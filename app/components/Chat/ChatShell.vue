<script setup lang="ts">
/**
 * ChatShell.vue
 * A universal layout container for any chat-driven page.
 */
const props = withDefaults(defineProps<{
  embedded?: boolean
  fixedInput?: boolean
}>(), {
  embedded: false,
  fixedInput: false
})

const shellEl = ref<HTMLElement | null>(null)
const headerEl = ref<HTMLElement | null>(null)
const footerEl = ref<HTMLElement | null>(null)

function updateLayoutVars() {
  if (!shellEl.value) {
    return
  }

  const headerHeight = headerEl.value?.offsetHeight ?? 0
  const footerHeight = footerEl.value?.offsetHeight ?? 0

  shellEl.value.style.setProperty('--chat-shell-header-height', `${headerHeight}px`)
  shellEl.value.style.setProperty('--chat-shell-footer-height', `${footerHeight}px`)
}

onMounted(() => {
  if (!props.fixedInput || !import.meta.client) {
    return
  }

  const observer = new ResizeObserver(() => {
    updateLayoutVars()
  })

  if (headerEl.value) {
    observer.observe(headerEl.value)
  }

  if (footerEl.value) {
    observer.observe(footerEl.value)
  }

  nextTick(() => {
    updateLayoutVars()
  })

  onBeforeUnmount(() => {
    observer.disconnect()
  })
})
</script>

<template>
  <div
    ref="shellEl"
    class="relative flex w-full flex-col overflow-hidden bg-background"
    :class="props.embedded
      ? 'h-full min-h-0 rounded-[1.75rem] border border-border shadow-[0_40px_120px_rgba(0,0,0,0.32)]'
      : 'h-[100svh] min-h-[100svh]'"
  >
    <!-- Header Area: Usually holds the RunningQuoteBar or other banners -->
    <header
      ref="headerEl"
      class="z-10 flex-none border-b border-border bg-background/80 p-4 backdrop-blur-md"
    >
      <div class="max-w-4xl mx-auto flex items-center justify-between w-full h-full gap-4">
        <!-- Left Action Slot -->
        <div class="flex flex-1 items-center justify-start gap-3">
          <slot name="header-left">
            <AppLogo class="h-8 w-auto" />
          </slot>
        </div>

        <!-- Center Banner Area -->
        <div class="flex-none text-center">
          <slot name="header-center" />
        </div>

        <!-- Right Action Slot -->
        <div class="flex-1 flex justify-end">
          <slot name="header-right" />
        </div>
      </div>
    </header>

    <div
      v-if="$slots.subheader"
      class="shrink-0 border-b border-border/60 bg-background/95 backdrop-blur-md"
      :class="props.fixedInput ? 'overflow-y-auto' : ''"
      :style="props.fixedInput
        ? {
          maxHeight: 'min(40rem, calc(100svh - var(--chat-shell-header-height, 0px) - var(--chat-shell-footer-height, 0px) - 1rem))'
        }
        : undefined"
    >
      <div class="max-w-2xl mx-auto w-full py-3">
        <slot name="subheader" />
      </div>
    </div>

    <!-- Scrollable Messages Area -->
    <main
      class="min-h-0 flex-1 w-full justify-center overflow-y-auto p-4 scroll-smooth"
      :class="props.fixedInput ? 'flex' : 'flex'"
      :style="props.fixedInput
        ? {
          scrollPaddingBottom: 'calc(var(--chat-shell-footer-height, 0px) + 1.5rem)'
        }
        : undefined"
    >
      <div
        class="w-full max-w-2xl flex flex-col gap-6"
        :style="props.fixedInput
          ? {
            paddingBottom: 'calc(var(--chat-shell-footer-height, 0px) + 1.5rem)'
          }
          : undefined"
      >
        <slot name="messages" />
      </div>
    </main>

    <div
      v-if="$slots.prefooter"
      class="z-10 shrink-0 bg-gradient-to-t from-background via-background/95 to-background/85 px-4 pt-10"
    >
      <div class="mx-auto w-full max-w-2xl">
        <slot name="prefooter" />
      </div>
    </div>

    <!-- Fixed Input Area Container -->
    <footer
      ref="footerEl"
      class="z-10 w-full border-t border-border/40 bg-gradient-to-t from-background via-background/95 to-background/80 px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-3 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]"
      :class="props.fixedInput
        ? 'absolute inset-x-0 bottom-0 shrink-0'
        : 'shrink-0'"
    >
      <div class="max-w-2xl mx-auto w-full">
        <slot name="input" />
      </div>
    </footer>
  </div>
</template>
