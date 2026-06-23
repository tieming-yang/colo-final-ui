<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'
const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const phone = ref(orderState.value.contact.phone)

const submit = () => {
  if (!phone.value) return
  orderState.value.contact.phone = phone.value
  addMessage('user', phone.value, 'text')
  advanceTo('contact_name')
}
</script>
<template>
  <div class="flex items-center w-full h-full gap-2 px-1">
    <UiInput v-model="phone" type="tel" placeholder="Phone number" class="flex-1 h-12 text-lg" @keyup.enter="submit" />
    <UiButton size="lg" @click="submit" class="h-12" :disabled="!phone">Next</UiButton>
  </div>
</template>
