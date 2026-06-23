<!--
  AI-extended component (not authored by designer).
  See brief: docs/design/briefs/customer-rent-path.md on vue-prototype branch.
-->
<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { usePricing } from '~/composables/usePricing'
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'

const { hardwareClasses, loadAll, formatPrice } = usePricing()
const { advanceTo, addMessage, setRentChoice, orderState } = useOrderChatMachine()

const availableClasses = computed(() =>
  hardwareClasses.value.filter(h => h.available_count > 0)
)

onMounted(async () => {
  if (hardwareClasses.value.length === 0) {
    await loadAll()
  }
})

function pick(sku: string, displayName: string, monthlyCents: number) {
  setRentChoice({ sku, displayName, monthlyCents })
  addMessage('user', displayName, 'text')
  advanceTo('rent_choice')
}
</script>

<template>
  <div class="space-y-3 w-full">
    <p class="text-sm text-muted-foreground text-center">
      Pick a server class — only in-stock options shown.
    </p>

    <div
      v-if="availableClasses.length === 0 && hardwareClasses.length === 0"
      class="py-6 text-center text-sm text-muted-foreground"
    >
      Loading available hardware…
    </div>

    <div
      v-else-if="availableClasses.length === 0"
      class="py-6 text-center text-sm text-muted-foreground"
    >
      All classes are currently out of stock. Use
      <strong>/pricing</strong> to get notified when one becomes available.
    </div>

    <div
      v-else
      class="grid grid-cols-1 gap-2"
    >
      <button
        v-for="hw in availableClasses"
        :key="hw.sku"
        class="w-full text-left rounded-xl border border-border bg-card p-3 hover:border-primary hover:bg-primary/5 transition-colors"
        @click="pick(hw.sku, hw.display_name, hw.monthly_cents)"
      >
        <div class="flex items-start justify-between gap-2">
          <span class="font-semibold text-sm text-highlighted">{{ hw.display_name }}</span>
          <span class="shrink-0 text-xs font-medium text-green-600 dark:text-green-400">
            {{ hw.available_count }} available
          </span>
        </div>
        <p
          v-if="hw.description"
          class="mt-1 text-xs text-muted-foreground line-clamp-2"
        >
          {{ hw.description }}
        </p>
        <div class="mt-2 text-base font-bold text-primary">
          {{ formatPrice(hw.monthly_cents) }}/mo
        </div>
      </button>
    </div>

    <p class="text-xs text-muted-foreground text-center">
      Out-of-stock classes hidden. Want one notified? Use /pricing.
    </p>
  </div>
</template>
