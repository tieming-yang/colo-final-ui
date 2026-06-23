<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'
const { advanceTo, addMessage } = useOrderChatMachine()

const code = ref('')
const isVerifying = ref(false)

const submit = () => {
  if (code.value.length < 6) return
  isVerifying.value = true
  
  setTimeout(() => {
    addMessage('user', code.value, 'text')
    advanceTo('contact_phone')
  }, 1000)
}
</script>
<template>
  <div class="flex items-center w-full h-full gap-2 px-1">
    <UiInput 
      v-model="code" 
      placeholder="000000" 
      class="flex-1 h-12 text-center text-2xl font-mono tracking-[0.5em]" 
      :maxlength="6"
      @keyup.enter="submit"
    />
    <UiButton size="lg" @click="submit" class="h-12 w-24 relative overflow-hidden" :disabled="code.length < 6 || isVerifying">
      <span :class="{'opacity-0': isVerifying}">Verify</span>
      <div v-if="isVerifying" class="absolute inset-0 flex items-center justify-center">
        <Icon name="lucide:loader-2" class="w-5 h-5 animate-spin" />
      </div>
    </UiButton>
  </div>
</template>
