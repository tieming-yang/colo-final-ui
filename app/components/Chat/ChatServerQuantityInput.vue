<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'
const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const options = [1, 2, 3, 4, 5]

const select = (qty: number) => {
  addMessage('user', `${qty} server${qty === 1 ? '' : 's'}`, 'text')
  
  orderState.value.servers = Array.from({ length: qty }).map((_, i) => ({
    id: String(i + 1),
    uSize: 1,
    powerDraw: 300,
    ips: 1,
    bandwidth: '100M',
    tier: 'Watch',
    oobAddon: false,
    consentClasses: { restart: true, freeDisk: true, killRunaway: true, patch: true, reboot: true }
  }))
  
  advanceTo('config_u_size')
}
</script>
<template>
  <div class="flex items-center justify-between w-full h-full gap-2 px-1">
    <UiButton 
      v-for="opt in options" 
      :key="opt" 
      variant="outline" 
      class="flex-1 h-12 text-lg"
      @click="select(opt)"
    >
      {{ opt }}
    </UiButton>
  </div>
</template>
