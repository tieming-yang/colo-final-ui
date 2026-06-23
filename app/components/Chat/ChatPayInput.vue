<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'

const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const isValid = computed(() => {
  const digits = orderState.value.payment.cardNumber.replace(/\s+/g, '')
  return digits.length >= 15 && orderState.value.payment.expiry.length >= 4 && orderState.value.payment.cvc.length >= 3
})

// Calculate totals (same logic as SummaryCard)
const totalCost = computed(() => {
  let total = 0
  for (const server of orderState.value.servers) {
    const extraU = Math.max(0, server.uSize - 1)
    total += extraU * 4.99
    total += server.ips * 4.99
    if (server.bandwidth === '1G') total += 9.99
    if (server.tier === 'Watch') total += 4.99
    else if (server.tier === 'Manage') total += 14.99
    else if (server.tier === 'Manage+') total += 19.99
    if (server.oobAddon) total += 9.99
  }
  return total
})

const lastFour = computed(() => {
  const digits = orderState.value.payment.cardNumber.replace(/\D/g, '')
  return digits.slice(-4)
})

const handleContinue = () => {
  if (!isValid.value) {
    return
  }

  addMessage('user', `Card ending in ${lastFour.value || '0000'} added`, 'text')
  advanceTo('billing_address')
}
</script>

<template>
  <div class="flex flex-col gap-2 w-full h-full px-2">
    <div class="flex items-center gap-2">
      <UiInput
        v-model="orderState.payment.cardNumber"
        placeholder="Card number"
        class="h-8 text-sm font-mono flex-1"
      />
      <UiInput
        v-model="orderState.payment.expiry"
        placeholder="MM/YY"
        class="h-8 text-sm font-mono w-20"
      />
      <UiInput
        v-model="orderState.payment.cvc"
        placeholder="CVC"
        class="h-8 text-sm font-mono w-16"
        type="password"
      />
    </div>
    <div class="flex items-center justify-between">
      <span class="text-xs text-muted-foreground">
        Total: <span class="font-semibold text-primary">${{ totalCost.toFixed(2) }}/mo</span>
      </span>
      <UiButton
        size="sm"
        :disabled="!isValid"
        @click="handleContinue"
      >
        Continue to billing
      </UiButton>
    </div>
  </div>
</template>
