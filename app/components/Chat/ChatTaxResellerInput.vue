<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'
import { computed } from 'vue'

const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const isReseller = computed({
  get: () => !!orderState.value.tax.isReseller,
  set: (val: boolean) => { orderState.value.tax.isReseller = val }
})

const submit = () => {
  if (isReseller.value) {
    addMessage('user', "Yes, I'm a reseller.", 'text')
    advanceTo('tax_upload')
  } else {
    addMessage('user', "No, charge standard tax.", 'text')
    advanceTo('tax_tos')
  }
}
</script>

<template>
  <div class="flex items-center gap-3 w-full h-full px-2">
    <div class="flex items-center space-x-2 flex-1">
      <UiCheckbox id="reseller-check" v-model="isReseller" />
      <UiLabel for="reseller-check" class="cursor-pointer text-sm">I am reselling these services</UiLabel>
    </div>
    <UiButton size="sm" @click="submit">
      {{ isReseller ? 'Upload Certificate →' : 'Continue' }}
    </UiButton>
  </div>
</template>
