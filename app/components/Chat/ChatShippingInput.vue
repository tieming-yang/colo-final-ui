<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'

const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const isValid = computed(() => {
  const s = orderState.value.shipping
  return s.street && s.city && s.state && s.zip
})

const submit = () => {
  if (!isValid.value) return
  const s = orderState.value.shipping
  addMessage('user', `Shipping from: ${s.street}, ${s.city}, ${s.state} ${s.zip}`, 'text')
  advanceTo('pay')
}
</script>

<template>
  <div class="flex flex-col gap-2 w-full px-2">
    <div class="grid grid-cols-2 gap-2">
      <UiInput
        v-model="orderState.shipping.street"
        placeholder="Street address"
        class="col-span-2 h-8 text-sm"
      />
      <UiInput
        v-model="orderState.shipping.city"
        placeholder="City"
        class="h-8 text-sm"
      />
      <UiInput
        v-model="orderState.shipping.state"
        placeholder="State"
        class="h-8 text-sm"
      />
    </div>
    <div class="flex items-center gap-2">
      <UiInput
        v-model="orderState.shipping.zip"
        placeholder="ZIP"
        class="h-8 text-sm flex-1"
      />
      <UiInput
        v-model="orderState.shipping.country"
        placeholder="Country"
        class="h-8 text-sm flex-1"
      />
      <UiButton size="sm" :disabled="!isValid" @click="submit">Submit</UiButton>
    </div>
  </div>
</template>
