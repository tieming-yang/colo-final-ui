<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'
const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const select = (addon: boolean) => {
  orderState.value.servers.forEach(s => s.oobAddon = addon)
  const text = addon ? 'Yes, add OOB LXC (+$9.99/mo)' : 'No OOB'
  addMessage('user', text, 'text')
  
  // Conditionally route to consent if tier is anything but 'None'
  const isManaged = orderState.value.servers.some(s => s.tier !== 'None')
  if (isManaged) {
    advanceTo('config_consent')
  } else {
    advanceTo('config_term')
  }
}
</script>
<template>
  <div class="flex items-center justify-between w-full h-full gap-2 px-1">
    <UiButton variant="outline" class="flex-1 h-12 text-lg" @click="select(false)">
      No thanks
    </UiButton>
    <UiButton class="flex-1 h-12 flex flex-col items-center justify-center" @click="select(true)">
      <span>Add OOB LXC</span><span class="text-[10px] opacity-80">+$9.99/mo</span>
    </UiButton>
  </div>
</template>
