<!--
  AI-extended component (not authored by designer).
  See brief: docs/design/briefs/customer-rent-path.md on vue-prototype branch.
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'
import { usePricing } from '~/composables/usePricing'

const { orderState, advanceTo, goBack } = useOrderChatMachine()
const { formatPrice } = usePricing()

const choice = computed(() => orderState.value.rentChoice)

function confirm() {
  advanceTo('rent_upsell_tier')
}

function back() {
  goBack()
}
</script>

<template>
  <div class="space-y-3 w-full">
    <p class="text-sm text-highlighted">
      You picked <strong>{{ choice?.displayName }}</strong> at
      <strong>{{ formatPrice(choice?.monthlyCents ?? 0) }}/mo</strong>.
    </p>
    <p class="text-xs text-muted-foreground">
      Includes Manage tier + 1 Protected IP. Power above the server's typical draw
      is metered at $0.20/W.
    </p>
    <div class="flex gap-2">
      <UiButton
        variant="outline"
        class="flex-1 h-10 text-sm"
        @click="back"
      >
        Pick a different one
      </UiButton>
      <UiButton
        class="flex-1 h-10 text-sm"
        @click="confirm"
      >
        That's it &rarr;
      </UiButton>
    </div>
  </div>
</template>
