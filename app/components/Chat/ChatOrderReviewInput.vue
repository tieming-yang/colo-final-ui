<script setup lang="ts">
import type { OrderPhase } from '~/composables/useOrderChatMachine'
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'

const { ORDER_REVIEW_SECTIONS, addMessage, advanceTo, goToPhase } = useOrderChatMachine()

function openSection(sectionId: string, phase: OrderPhase) {
  if (sectionId === 'confirm') {
    addMessage('user', 'Review complete — confirm the order', 'text')
    advanceTo('confirm')
    return
  }

  addMessage('user', `Review: edit ${sectionId}`, 'text')
  goToPhase(phase)
}
</script>

<template>
  <div class="flex flex-col gap-3 px-2">
    <div class="relative -mx-1 overflow-x-auto scrollbar-none">
      <div class="flex min-w-max gap-2 px-1">
        <button
          v-for="section in ORDER_REVIEW_SECTIONS"
          :key="section.id"
          class="shrink-0 rounded-xl border px-4 py-2.5 text-left transition-colors min-w-[132px]"
          :class="section.id === 'confirm'
            ? 'border-primary/35 bg-primary/12 text-primary hover:bg-primary/16'
            : 'border-border bg-card/80 text-foreground hover:bg-accent/50'"
          @click="openSection(section.id, section.phase)"
        >
          <p class="text-sm font-semibold leading-tight">
            {{ section.label }}
          </p>
          <p class="mt-0.5 text-xs opacity-80">
            {{ section.id === 'confirm' ? 'process payment' : 'jump back to edit' }}
          </p>
        </button>
      </div>
    </div>

    <p class="text-xs text-muted-foreground">
      Scroll to the right-most item when you are ready to confirm the order. Each earlier button returns you to that section.
    </p>
  </div>
</template>

<style scoped>
.scrollbar-none::-webkit-scrollbar {
  display: none;
}

.scrollbar-none {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
