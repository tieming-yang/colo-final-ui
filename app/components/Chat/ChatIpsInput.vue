<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'
const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const ips = ref(orderState.value.servers[0]?.ips || 1)

const submit = () => {
  orderState.value.servers.forEach(s => s.ips = ips.value)
  addMessage('user', `${ips.value} IPv4 Address${ips.value > 1 ? 'es' : ''}`, 'text')
  advanceTo('config_bandwidth')
}
</script>
<template>
  <div class="flex items-center justify-between w-full h-full px-4 gap-4">
    <div class="flex items-center gap-4 flex-1 justify-center">
      <UiButton variant="outline" size="icon" @click="ips = Math.max(1, ips - 1)">
        <Icon name="lucide:minus" class="w-5 h-5" />
      </UiButton>
      <div class="font-mono text-2xl font-bold w-12 text-center">{{ ips }}</div>
      <UiButton variant="outline" size="icon" @click="ips++">
        <Icon name="lucide:plus" class="w-5 h-5" />
      </UiButton>
    </div>
    <UiButton size="lg" @click="submit">Confirm</UiButton>
  </div>
</template>
