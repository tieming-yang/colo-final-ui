<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'

const { orderState, advanceTo, addMessage, goToPhase } = useOrderChatMachine()
const router = useRouter()

const isCheckingOut = ref(false)

const handleCheckout = () => {
  isCheckingOut.value = true
  
  // Mock Stripe Processing Delay
  setTimeout(() => {
    addMessage('user', "Paid", 'text')
    advanceTo('complete')
    router.push('/order/success')
  }, 1500)
}

// Calculate totals
const totalCost = computed(() => {
  let total = 0
  for (const server of orderState.value.servers) {
    const extraU = Math.max(0, server.uSize - 1)
    total += extraU * 4.99
    total += server.ips * 4.99
    if (server.bandwidth === '1G') total += 9.99
    if (server.tier === 'Watch') total += 4.99
    else if (server.tier === 'Manage') total += 14.99
    else if (server.tier === 'Manage+') total += 19.99
    if (server.oobAddon) total += 9.99
  }
  return total
})
</script>

<template>
  <div class="flex flex-col gap-6 w-full">
    <div class="text-center pb-2 border-b border-border">
      <h3 class="font-semibold text-xl">Double Check Your Order</h3>
    </div>

    <!-- Breakdown List -->
    <div class="space-y-4">
      <div class="bg-card border border-border rounded-lg p-4">
        <div class="flex items-center justify-between mb-2">
          <h4 class="font-semibold flex items-center gap-2">
            <Icon name="lucide:server" class="w-4 h-4 text-primary" />
            Server Configuration
          </h4>
          <UiButton variant="ghost" size="sm" class="h-6 text-xs text-muted-foreground" @click="goToPhase('server_quantity')">Edit</UiButton>
        </div>
        <div class="text-sm space-y-1">
          <div class="flex justify-between">
            <span class="text-muted-foreground">Quantity</span>
            <span>{{ orderState.servers.length }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-muted-foreground">Size</span>
            <span>{{ orderState.servers[0]?.uSize }}U</span>
          </div>
          <div class="flex justify-between">
            <span class="text-muted-foreground">Power Estimate</span>
            <span>{{ orderState.servers[0]?.powerDraw }}W</span>
          </div>
          <div class="flex justify-between">
            <span class="text-muted-foreground">Tier</span>
            <span>{{ orderState.servers[0]?.tier }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-muted-foreground">OOB Add-on</span>
            <span>{{ orderState.servers[0]?.oobAddon ? 'Yes' : 'No' }}</span>
          </div>
        </div>
      </div>

      <div class="bg-card border border-border rounded-lg p-4">
        <div class="flex items-center justify-between mb-2">
          <h4 class="font-semibold flex items-center gap-2">
            <Icon name="lucide:file-text" class="w-4 h-4 text-primary" />
            Contract
          </h4>
          <UiButton variant="ghost" size="sm" class="h-6 text-xs text-muted-foreground" @click="goToPhase('config_term')">Edit</UiButton>
        </div>
        <div class="text-sm space-y-1">
          <div class="flex justify-between">
            <span class="text-muted-foreground">Term Length</span>
            <span>{{ orderState.contractTerm === '3yr' ? '3 Years' : orderState.contractTerm === '1yr' ? '1 Year' : 'Month-to-Month' }}</span>
          </div>
        </div>
      </div>

      <div class="bg-card border border-border rounded-lg p-4">
        <div class="flex items-center justify-between mb-2">
          <h4 class="font-semibold flex items-center gap-2">
            <Icon name="lucide:user" class="w-4 h-4 text-primary" />
            Contact Info
          </h4>
          <UiButton variant="ghost" size="sm" class="h-6 text-xs text-muted-foreground" @click="goToPhase('contact_email')">Edit</UiButton>
        </div>
        <div class="text-sm space-y-1">
          <div class="flex justify-between">
            <span class="text-muted-foreground">Email</span>
            <span>{{ orderState.contact.email || 'Not provided' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-muted-foreground">Phone</span>
            <span>{{ orderState.contact.phone || 'Not provided' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-muted-foreground">Name</span>
            <span>{{ orderState.contact.name || 'Not provided' }}</span>
          </div>
        </div>
      </div>

      <div class="bg-card border border-border rounded-lg p-4 flex justify-between items-center">
        <div class="font-semibold text-foreground">Total Monthly</div>
        <div class="font-semibold text-lg text-primary">${{ totalCost.toFixed(2) }}/mo</div>
      </div>
    </div>

    <!-- Credit Card Mock -->
    <div class="flex flex-col gap-3">
      <UiLabel class="font-semibold">Payment Method</UiLabel>
      <div class="p-4 border border-border rounded-xl bg-card flex flex-col gap-4">
        <div class="flex flex-col gap-1.5">
          <UiLabel for="cc" class="text-xs text-muted-foreground">Card Number</UiLabel>
          <UiInput id="cc" placeholder="0000 0000 0000 0000" class="font-mono" />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="flex flex-col gap-1.5">
            <UiLabel for="exp" class="text-xs text-muted-foreground">Expiry</UiLabel>
            <UiInput id="exp" placeholder="MM/YY" class="font-mono" />
          </div>
          <div class="flex flex-col gap-1.5">
            <UiLabel for="cvc" class="text-xs text-muted-foreground">CVC</UiLabel>
            <UiInput id="cvc" placeholder="123" class="font-mono" type="password" />
          </div>
        </div>
      </div>
    </div>

    <!-- Checkout Button -->
    <UiButton 
      class="w-full mt-2 relative overflow-hidden group" 
      size="lg" 
      @click="handleCheckout" 
      :disabled="isCheckingOut"
    >
      <span :class="{'opacity-0': isCheckingOut}">Lock it in →</span>
      <div v-if="isCheckingOut" class="absolute inset-0 flex items-center justify-center">
        <Icon name="lucide:loader-2" class="w-5 h-5 animate-spin" />
      </div>
      <!-- Subtle shine animation -->
      <div class="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:animate-shine"></div>
    </UiButton>
  </div>
</template>
