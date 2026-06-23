<!--
  AI-extended component (not authored by designer).
  See brief: docs/design/briefs/customer-rent-path.md on vue-prototype branch.
-->
<script setup lang="ts">
import { shallowRef } from 'vue'
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'

const { advanceTo, addMessage, orderState } = useOrderChatMachine()

const additionalIps = shallowRef(0)

function confirm() {
  orderState.value.rentUpsells = {
    ...orderState.value.rentUpsells,
    additionalIps: additionalIps.value
  }
  const label = additionalIps.value === 0
    ? 'Continue to checkout →'
    : `${additionalIps.value} additional IP${additionalIps.value > 1 ? 's' : ''} → checkout`
  addMessage('user', label, 'text')
  advanceTo('pay')
}
</script>

<template>
  <div class="space-y-3 w-full">
    <p class="text-sm text-highlighted">
      Your bundle includes 1 Protected IP. Need more?
    </p>
    <label class="block text-sm">
      <span class="text-muted-foreground">Additional IPs (×$4.99/mo each)</span>
      <UiInput
        v-model.number="additionalIps"
        type="number"
        min="0"
        max="10"
        class="w-full mt-1"
      />
    </label>
    <UiButton
      class="w-full h-10 text-sm"
      @click="confirm"
    >
      Continue to checkout &rarr;
    </UiButton>
  </div>
</template>
