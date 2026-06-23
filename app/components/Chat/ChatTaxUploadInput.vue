<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'
import { ref } from 'vue'

const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const fileName = ref('')

const handleFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (file) {
    fileName.value = file.name
    orderState.value.tax.certUploaded = true
  }
}

const submit = () => {
  addMessage('user', `Certificate uploaded: ${fileName.value}`, 'text')
  advanceTo('tax_tos')
}
</script>

<template>
  <div class="flex items-center gap-3 w-full h-full px-2">
    <div class="flex items-center gap-2 flex-1 min-w-0">
      <label
        class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-dashed border-primary/50 bg-primary/5 cursor-pointer hover:bg-primary/10 transition-colors"
      >
        <Icon name="lucide:upload" class="w-3.5 h-3.5" />
        Choose File
        <input type="file" accept=".pdf,.jpg,.jpeg,.png" class="hidden" @change="handleFileChange" />
      </label>
      <span class="text-xs text-muted-foreground truncate">{{ fileName || 'No file chosen' }}</span>
    </div>
    <UiButton size="sm" :disabled="!orderState.tax.certUploaded" @click="submit">
      Continue
    </UiButton>
  </div>
</template>
