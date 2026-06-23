<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'
import { computed } from 'vue'

const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const tosAccepted = computed({
  get: () => !!orderState.value.tax.tosAccepted,
  set: (val: boolean) => { orderState.value.tax.tosAccepted = val }
})

const submit = () => {
  if (!tosAccepted.value) {
    addMessage('user', 'Accept Terms', 'text')
    setTimeout(() => {
      addMessage('vera', "I need you to check the box to agree to our Terms of Service before we can continue.", 'text')
    }, 400)
    return
  }
  addMessage('user', "Terms accepted.", 'text')
  advanceTo('shipping')
}
</script>

<template>
  <div class="flex items-center gap-3 w-full h-full px-2">
    <div class="flex items-center space-x-2 flex-1">
      <UiCheckbox id="tos-check" v-model="tosAccepted" />
      <UiLabel for="tos-check" class="cursor-pointer text-sm">I agree to the Terms of Service and AUP</UiLabel>
    </div>
    <UiButton size="sm" @click="submit">Accept & Continue</UiButton>
  </div>
</template>
