<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'
const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const val = ref([orderState.value.servers[0]?.powerDraw || 300])

const submit = () => {
  orderState.value.servers.forEach(s => s.powerDraw = val.value[0]!)
  addMessage('user', `${val.value[0]}W estimated draw`, 'text')
  advanceTo('config_ips')
}
</script>
<template>
  <div class="flex flex-col justify-center w-full h-full gap-3 px-4">
    <div class="flex justify-between items-center text-sm font-medium">
      <span>100W</span>
      <span class="text-primary font-mono text-lg">{{ val[0] }}W</span>
      <span>2000W</span>
    </div>
    <div class="flex gap-4 items-center">
      <UiSlider v-model="val" :min="100" :max="2000" :step="50" class="flex-1" />
      <UiButton size="sm" @click="submit">Confirm</UiButton>
    </div>
  </div>
</template>
