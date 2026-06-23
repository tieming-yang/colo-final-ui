<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'

const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const quantityOptions = [1, 2, 3, 4, 5, 10, 'More']
const selected = ref<number | string>(orderState.value.servers.length)

const handleNext = () => {
  addMessage('user', `I am shipping ${selected.value} server${selected.value === 1 ? '' : 's'}`)
  
  // Update state
  const qty = typeof selected.value === 'number' ? selected.value : 1
  orderState.value.servers = Array.from({ length: qty }).map((_, i) => ({
    id: String(i + 1),
    uSize: 1,
    powerDraw: 300,
    ips: 1,
    bandwidth: '100M',
    tier: 'Watch',
    oobAddon: false,
    consentClasses: {
      restart: true,
      freeDisk: true,
      killRunaway: true,
      patch: true,
      reboot: true
    }
  }))

  advanceTo('config_u_size')
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="text-center pb-2 border-b border-border">
      <h3 class="font-semibold text-lg">How many servers are you shipping?</h3>
    </div>
    
    <UiRadioGroup v-model="selected" class="grid grid-cols-2 sm:grid-cols-4 gap-2">
      <div v-for="opt in quantityOptions" :key="opt" class="flex items-center space-x-2 border border-border p-3 rounded-lg" :class="{ 'border-primary bg-primary/5': selected === opt }">
        <UiRadioGroupItem :value="opt" :id="`qty-${opt}`" />
        <UiLabel :for="`qty-${opt}`" class="flex-1 cursor-pointer font-medium text-center">
          {{ opt }}
        </UiLabel>
      </div>
    </UiRadioGroup>
    
    <UiButton class="w-full mt-2" size="lg" @click="handleNext">
      Continue
    </UiButton>
  </div>
</template>
