<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'

const { advanceTo, addMessage } = useOrderChatMachine()

const handleGotIt = () => {
  addMessage('user', "Got it", 'text')
  addMessage('vera', "Let's get some basic contact info to save your spot.", 'text')
  advanceTo('contact_email')
}
</script>

<template>
  <div class="flex items-center justify-center w-full h-full px-2">
    <UiButton
      class="w-full h-12 text-lg font-bold"
      @click="handleGotIt"
    >
      Got it, I understand
    </UiButton>
  </div>
</template>
