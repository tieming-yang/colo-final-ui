<script setup lang="ts">
import { getCustomerPageTitle } from '~/constants/customer-workspace'
import PersonasVeraOverlay from '~/components/personas/VeraOverlay.vue'

const route = useRoute()

const isSidePanelOpen = ref(false)

const unversionedPath = computed(() => {
  const normalized = route.path.replace(/^\/v[0-9]+/, '')
  return normalized || '/'
})

const pageTitle = computed(() => getCustomerPageTitle(unversionedPath.value))
</script>

<template>
  <div class="relative flex h-[100svh] min-h-[100svh] w-full flex-col overflow-hidden bg-background text-foreground">
    <!-- Noise overlay -->
    <div class="absolute inset-0 pointer-events-none opacity-[0.02] bg-repeat bg-[url('/assets/noise-texture.svg')] z-50"></div>

    <header class="z-10 flex-none border-b border-border bg-background/80 p-4 backdrop-blur-md">
      <div class="mx-auto flex h-full w-full max-w-6xl items-center justify-between gap-4">
        <div class="flex flex-1 items-center justify-start gap-3">
          <AppLogo class="h-8 w-auto" />

          <UiButton
            size="icon"
            variant="ghost"
            @click="isSidePanelOpen = true"
          >
            <Icon
              class="h-5 w-5"
              name="lucide:menu"
            />
          </UiButton>
        </div>

        <div class="flex-none text-center">
          <div class="text-lg font-bold">
            {{ pageTitle }}
          </div>
        </div>

        <div class="flex flex-1 justify-end" />
      </div>
    </header>

    <main class="min-h-0 flex-1 overflow-y-auto p-4">
      <div class="mx-auto w-full max-w-6xl">
        <slot />
      </div>
    </main>

    <ChatSidePanel
      :open="isSidePanelOpen"
      @close="isSidePanelOpen = false"
    />

    <!-- Real-backed Vera overlay (fixed-position, bottom-right) -->
    <PersonasVeraOverlay />
  </div>
</template>
