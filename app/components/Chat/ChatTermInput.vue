<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'
const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const select = (term: '3yr' | '1yr' | 'm2m') => {
  orderState.value.contractTerm = term
  const text = term === '3yr' ? '3 Years' : term === '1yr' ? '1 Year' : 'Month-to-Month'
  addMessage('user', text, 'text')
  advanceTo('labor_disclosure')
}
</script>
<template>
  <div class="flex items-center justify-between w-full h-full gap-2 px-1">
    <UiButton variant="outline" class="flex-1 h-12 flex flex-col items-center justify-center" @click="select('3yr')">
      <span class="font-bold">3 Years</span><span class="text-[10px] text-muted-foreground">Best rate</span>
    </UiButton>
    <UiButton variant="outline" class="flex-1 h-12 flex flex-col items-center justify-center" @click="select('1yr')">
      <span class="font-bold">1 Year</span>
    </UiButton>
    <UiButton variant="outline" class="flex-1 h-12 flex flex-col items-center justify-center" @click="select('m2m')">
      <span class="font-bold">M2M</span><span class="text-[10px] text-muted-foreground">Flexible</span>
    </UiButton>
  </div>
</template>
