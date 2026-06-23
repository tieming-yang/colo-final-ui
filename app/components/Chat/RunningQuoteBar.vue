<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'
import { onClickOutside } from '@vueuse/core'

const { orderState, currentPhase } = useOrderChatMachine()

const breakdown = computed(() => {
  const items = []
  let total = 0
  
  for (const [idx, server] of orderState.value.servers.entries()) {
    const extraU = Math.max(0, server.uSize - 1)
    if (extraU > 0) items.push({ name: `Server ${idx+1} Extra U (${extraU}U)`, price: extraU * 4.99 })
    
    if (server.ips > 0) items.push({ name: `Server ${idx+1} IPs (${server.ips})`, price: server.ips * 4.99 })
    
    if (server.bandwidth === '1G') items.push({ name: `Server ${idx+1} 1Gbps Port`, price: 9.99 })
    
    if (server.tier === 'Watch') items.push({ name: `Server ${idx+1} Watch Tier`, price: 4.99 })
    else if (server.tier === 'Manage') items.push({ name: `Server ${idx+1} Manage Tier`, price: 14.99 })
    else if (server.tier === 'Manage+') items.push({ name: `Server ${idx+1} Manage+ Tier`, price: 19.99 })
    
    if (server.oobAddon) items.push({ name: `Server ${idx+1} OOB LXC`, price: 9.99 })
  }
  
  total = items.reduce((sum, item) => sum + item.price, 0)
  
  return { items, total }
})

const showLaborFooter = computed(() => {
  const phasesShowingLabor = [
    'contact_email',
    'contact_verify',
    'contact_phone',
    'contact_name',
    'contact_company',
    'tax_reseller',
    'tax_upload',
    'tax_tos',
    'shipping',
    'pay',
    'billing_address',
    'review',
    'confirm',
    'complete'
  ]
  return phasesShowingLabor.includes(currentPhase.value)
})

const isPreConfig = computed(() => currentPhase.value === 'intent')

const isPopoverOpen = ref(false)
const popoverRef = ref(null)

onClickOutside(popoverRef, () => {
  isPopoverOpen.value = false
})
</script>

<template>
  <div class="flex flex-col items-center justify-center relative" ref="popoverRef">
    <!-- Pinned Running Total with Custom Popover Trigger -->
    <button 
      v-if="!isPreConfig"
      @click="isPopoverOpen = !isPopoverOpen"
      class="text-2xl font-bold font-display tracking-tight text-foreground flex items-baseline gap-1 hover:text-primary transition-colors cursor-pointer"
    >
      ${{ breakdown.total.toFixed(2) }}
      <span class="text-sm font-normal text-muted-foreground">/mo</span>
      <Icon name="lucide:chevron-down" class="w-4 h-4 ml-1 text-muted-foreground transition-transform" :class="{'rotate-180': isPopoverOpen}" />
    </button>
    <div v-else class="text-xl font-bold font-display tracking-tight text-foreground flex items-baseline gap-1">
      Build Quote
    </div>
    
    <!-- Custom Popover Content -->
    <Transition name="fade-slide">
      <div 
        v-if="isPopoverOpen && !isPreConfig" 
        class="absolute top-full mt-2 w-64 p-3 bg-popover text-popover-foreground rounded-md border border-border shadow-md z-50 left-1/2 -translate-x-1/2"
      >
        <h4 class="font-semibold text-sm mb-2 pb-2 border-b border-border">Cost Breakdown</h4>
        <div class="space-y-1.5 text-sm">
          <div v-for="(item, i) in breakdown.items" :key="i" class="flex justify-between items-center">
            <span class="text-muted-foreground">{{ item.name }}</span>
            <span>${{ item.price.toFixed(2) }}</span>
          </div>
          <div v-if="breakdown.items.length === 0" class="text-muted-foreground text-xs italic text-center py-2">
            No charges yet.
          </div>
        </div>
        <div class="mt-3 pt-2 border-t border-border flex justify-between items-center font-semibold text-primary">
          <span>Total</span>
          <span>${{ breakdown.total.toFixed(2) }}/mo</span>
        </div>
      </div>
    </Transition>
    
    <!-- Subtitle / Server count -->
    <div v-if="!isPreConfig" class="text-xs text-muted-foreground font-medium uppercase tracking-wider mt-0.5">
      {{ orderState.servers.length }} Server{{ orderState.servers.length > 1 ? 's' : '' }} 
      · {{ orderState.contractTerm === '3yr' ? '3 YRS' : orderState.contractTerm === '1yr' ? '1 YR' : 'M2M' }}
    </div>
    <div v-else class="text-xs text-muted-foreground font-medium uppercase tracking-wider mt-0.5">
      Ready to start
    </div>

    <!-- Labor Disclosure Footer -->
    <Transition name="fade">
      <div v-if="showLaborFooter" class="mt-1 text-[10px] text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-500/20">
        Physical hands $150/hr · 6 free services included
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translate(-50%, -5px);
}

.fade-slide-enter-to,
.fade-slide-leave-from {
  opacity: 1;
  transform: translate(-50%, 0);
}
</style>
