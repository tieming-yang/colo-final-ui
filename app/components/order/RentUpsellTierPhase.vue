<!--
  AI-extended component (not authored by designer).
  See brief: docs/design/briefs/customer-rent-path.md on vue-prototype branch.
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'
import { usePricing } from '~/composables/usePricing'

const { orderState, advanceTo, addMessage } = useOrderChatMachine()
const { products, loadAll, formatPrice } = usePricing()

// Make sure products are loaded (idempotent due to dedup in usePricing)
await loadAll()

const managePrice = computed(() => {
  const p = products.value.find(x => x.sku === 'tier-manage')
  return p?.monthly_cents ?? 1499  // fallback to known price
})
const managePlusPrice = computed(() => {
  const p = products.value.find(x => x.sku === 'tier-manage-plus')
  return p?.monthly_cents ?? 1999  // fallback
})
const upgradeDelta = computed(() => managePlusPrice.value - managePrice.value)

function pick(tier: 'tier-manage' | 'tier-manage-plus') {
  orderState.value.rentUpsells = { ...orderState.value.rentUpsells, tier }
  const label = tier === 'tier-manage-plus' ? 'Upgrade to Manage+' : 'Stay on Manage'
  addMessage('user', label, 'text')
  advanceTo('rent_upsell_ips')
}
</script>

<template>
  <div class="space-y-3 w-full">
    <p class="text-sm text-highlighted">
      Your bundle includes <strong>Manage</strong> ({{ formatPrice(managePrice) }}/mo).
      Want priority support?
    </p>
    <div class="flex gap-2">
      <UiButton
        variant="outline"
        class="flex-1 h-10 text-sm"
        @click="pick('tier-manage')"
      >
        Stay on Manage
      </UiButton>
      <UiButton
        class="flex-1 h-10 text-sm"
        @click="pick('tier-manage-plus')"
      >
        Upgrade to Manage+ (+{{ formatPrice(upgradeDelta) }}/mo)
      </UiButton>
    </div>
  </div>
</template>
