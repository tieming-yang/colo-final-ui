<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'
const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const company = ref(orderState.value.contact.company || '')

const submit = () => {
  orderState.value.contact.company = company.value
  const text = company.value ? company.value : "Skip (Personal)"
  addMessage('user', text, 'text')
  advanceTo('tax_reseller')
}
</script>
<template>
  <div class="flex items-center w-full h-full gap-2 px-1">
    <UiInput v-model="company" type="text" placeholder="Company name (optional)" class="flex-1 h-12 text-lg" @keyup.enter="submit" />
    <UiButton variant="outline" size="lg" @click="submit" class="h-12 w-20">Skip</UiButton>
    <UiButton size="lg" @click="submit" class="h-12 w-20" :disabled="!company">Next</UiButton>
  </div>
</template>
