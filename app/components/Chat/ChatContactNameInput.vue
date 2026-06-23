<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'
const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const name = ref(orderState.value.contact.name)

const submit = () => {
  if (!name.value) return
  orderState.value.contact.name = name.value
  addMessage('user', name.value, 'text')
  advanceTo('contact_company')
}
</script>
<template>
  <div class="flex items-center w-full h-full gap-2 px-1">
    <UiInput v-model="name" type="text" placeholder="Full name" class="flex-1 h-12 text-lg" @keyup.enter="submit" />
    <UiButton size="lg" @click="submit" class="h-12" :disabled="!name">Next</UiButton>
  </div>
</template>
