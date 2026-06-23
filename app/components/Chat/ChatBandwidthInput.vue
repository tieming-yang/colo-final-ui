<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'
const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const select = (bw: '100M' | '1G') => {
  orderState.value.servers.forEach(s => s.bandwidth = bw)
  const text = bw === '100M' ? '100M (Included)' : '1G (+$9.99/mo)'
  addMessage('user', text, 'text')
  advanceTo('config_tier')
}
</script>
<template>
  <div class="flex items-center justify-between w-full h-full gap-2 px-1">
    <UiButton variant="outline" class="flex-1 h-12 flex flex-col items-center justify-center" @click="select('100M')">
      <span>100Mbps</span><span class="text-[10px] text-muted-foreground">Included</span>
    </UiButton>
    <UiButton variant="outline" class="flex-1 h-12 flex flex-col items-center justify-center border-primary/30" @click="select('1G')">
      <span>1Gbps</span><span class="text-[10px] text-primary">+$9.99/mo</span>
    </UiButton>
  </div>
</template>
