<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'
const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const email = ref(orderState.value.contact.email)

const submit = () => {
  if (!email.value) return
  orderState.value.contact.email = email.value
  addMessage('user', email.value, 'text')
  advanceTo('contact_verify')
}
</script>
<template>
  <div class="flex items-center w-full h-full gap-2 px-1">
    <UiInput v-model="email" type="email" placeholder="Email address" class="flex-1 h-12 text-lg" @keyup.enter="submit" />
    <UiButton size="lg" @click="submit" class="h-12" :disabled="!email">Next</UiButton>
  </div>
</template>
