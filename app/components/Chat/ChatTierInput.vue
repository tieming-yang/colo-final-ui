<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'
const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const select = (tier: 'None' | 'Watch' | 'Manage' | 'Manage+') => {
  orderState.value.servers.forEach(s => s.tier = tier)
  addMessage('user', `Tier: ${tier}`, 'text')
  advanceTo('config_oob')
}
</script>
<template>
  <div class="flex items-center w-full h-full gap-2 px-1 overflow-x-auto snap-x pb-1">
    <UiButton variant="outline" class="h-14 min-w-[120px] snap-center flex flex-col items-center justify-center" @click="select('None')">
      <span class="font-bold">None</span><span class="text-[10px] text-muted-foreground">$0</span>
    </UiButton>
    <UiButton class="h-14 min-w-[120px] snap-center flex flex-col items-center justify-center relative pt-4" @click="select('Watch')">
      <div class="absolute top-0.5 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[7px] font-bold px-1.5 py-px rounded-full leading-tight">DEFAULT</div>
      <span class="font-bold">Watch</span><span class="text-[10px] opacity-80">$4.99/mo</span>
    </UiButton>
    <UiButton variant="outline" class="h-14 min-w-[120px] snap-center flex flex-col items-center justify-center border-primary/30" @click="select('Manage')">
      <span class="font-bold">Manage</span><span class="text-[10px] text-muted-foreground">$14.99/mo</span>
    </UiButton>
    <UiButton variant="outline" class="h-14 min-w-[120px] snap-center flex flex-col items-center justify-center border-primary/50" @click="select('Manage+')">
      <span class="font-bold text-primary">Manage+</span><span class="text-[10px] text-muted-foreground">$19.99/mo</span>
    </UiButton>
  </div>
</template>
