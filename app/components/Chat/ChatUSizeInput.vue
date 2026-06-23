<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'
const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const select = (size: 1|2|4) => {
  // Apply to all servers for now since we are optimizing N=1 flow
  orderState.value.servers.forEach(s => s.uSize = size)
  const price = size === 1 ? '$0' : size === 2 ? '+$4.99/mo' : '+$14.97/mo'
  addMessage('user', `${size}U (${price})`, 'text')
  advanceTo('config_power')
}
</script>
<template>
  <div class="flex items-center justify-between w-full h-full gap-2 px-1">
    <UiButton variant="outline" class="flex-1 h-12 flex flex-col items-center justify-center" @click="select(1)">
      <span>1U</span><span class="text-[10px] text-muted-foreground">$0</span>
    </UiButton>
    <UiButton variant="outline" class="flex-1 h-12 flex flex-col items-center justify-center" @click="select(2)">
      <span>2U</span><span class="text-[10px] text-muted-foreground">+$4.99/mo</span>
    </UiButton>
    <UiButton variant="outline" class="flex-1 h-12 flex flex-col items-center justify-center" @click="select(4)">
      <span>4U</span><span class="text-[10px] text-muted-foreground">+$14.97/mo</span>
    </UiButton>
  </div>
</template>
