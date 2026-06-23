<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'

const { orderState, advanceTo, addMessage } = useOrderChatMachine()

// For simplicity, we just bind to the first server in this phase
const server = computed(() => orderState.value.servers[0]!)

const handleConfirm = () => {
  addMessage('user', `Server configured: ${server.value.uSize}U, ${server.value.powerDraw}W, ${server.value.tier} tier.`)
  advanceTo('labor_disclosure')
  addMessage('vera', "Quick heads-up about physical hands. We include 6 free courtesy services...")
}
</script>

<template>
  <div class="flex flex-col gap-6 w-full">
    <div class="text-center pb-2 border-b border-border">
      <h3 class="font-semibold text-lg">Server Configuration</h3>
      <p class="text-sm text-muted-foreground">Adjust the specs to fit your needs.</p>
    </div>

    <!-- U Size -->
    <div class="flex flex-col gap-3">
      <UiLabel class="font-semibold">Form Factor (U Size)</UiLabel>
      <div class="flex gap-2">
        <UiButton 
          v-for="u in [1, 2, 4] as const" :key="u"
          :variant="server.uSize === u ? 'default' : 'outline'"
          @click="server.uSize = u"
          class="flex-1"
        >
          {{ u }}U {{ u > 1 ? `(+$${(u - 1) * 4.99})` : '(Free)' }}
        </UiButton>
      </div>
    </div>

    <!-- Power Draw Slider -->
    <div class="flex flex-col gap-3">
      <div class="flex justify-between items-end">
        <UiLabel class="font-semibold">Peak Power Draw (Estimated)</UiLabel>
        <span class="text-sm font-mono bg-muted px-2 py-0.5 rounded text-foreground">{{ server.powerDraw }}W</span>
      </div>
      <UiSlider
        :model-value="[server.powerDraw]"
        @update:model-value="val => { if (val?.[0]) server.powerDraw = val[0] }"
        :min="100"
        :max="2000"
        :step="50"
        class="py-2"
      />
      <p class="text-xs text-muted-foreground leading-tight">
        Your first invoice will use this estimate. Future invoices switch to measured watts — pay for what you use.
      </p>
    </div>

    <!-- Tier Picker -->
    <div class="flex flex-col gap-3">
      <UiLabel class="font-semibold">Management Tier</UiLabel>
      <UiRadioGroup v-model="server.tier" class="flex flex-col gap-2">
        <!-- Watch -->
        <div class="flex items-center space-x-2 border border-border p-3 rounded-lg" :class="{ 'border-primary bg-primary/5': server.tier === 'Watch' }">
          <UiRadioGroupItem value="Watch" id="tier-watch" />
          <UiLabel for="tier-watch" class="flex-1 cursor-pointer">
            <div class="font-medium flex justify-between">
              <span>Watch <span class="text-xs text-primary bg-primary/10 px-1.5 py-0.5 rounded-full ml-1">Preselected</span></span>
              <span>$4.99</span>
            </div>
            <p class="text-xs text-muted-foreground mt-0.5">"We tell you what's wrong."</p>
          </UiLabel>
        </div>
        <!-- None -->
        <div class="flex items-center space-x-2 border border-border p-3 rounded-lg" :class="{ 'border-primary bg-primary/5': server.tier === 'None' }">
          <UiRadioGroupItem value="None" id="tier-none" />
          <UiLabel for="tier-none" class="flex-1 cursor-pointer">
            <div class="font-medium flex justify-between">
              <span>None</span>
              <span>$0</span>
            </div>
            <p class="text-xs text-muted-foreground mt-0.5">"Pure colo. You handle everything."</p>
          </UiLabel>
        </div>
        <!-- Manage -->
        <div class="flex items-center space-x-2 border border-border p-3 rounded-lg" :class="{ 'border-primary bg-primary/5': server.tier === 'Manage' }">
          <UiRadioGroupItem value="Manage" id="tier-manage" />
          <UiLabel for="tier-manage" class="flex-1 cursor-pointer">
            <div class="font-medium flex justify-between">
              <span>Manage</span>
              <span>$14.99</span>
            </div>
            <p class="text-xs text-muted-foreground mt-0.5">"We fix it for you."</p>
          </UiLabel>
        </div>
        <!-- Manage+ -->
        <div class="flex items-center space-x-2 border border-border p-3 rounded-lg" :class="{ 'border-primary bg-primary/5': server.tier === 'Manage+' }">
          <UiRadioGroupItem value="Manage+" id="tier-manage-plus" />
          <UiLabel for="tier-manage-plus" class="flex-1 cursor-pointer">
            <div class="font-medium flex justify-between">
              <span>Manage+</span>
              <span>$19.99</span>
            </div>
            <p class="text-xs text-muted-foreground mt-0.5">"We fix it + human backstop."</p>
          </UiLabel>
        </div>
      </UiRadioGroup>
    </div>

    <!-- IPs & Bandwidth row -->
    <div class="grid grid-cols-2 gap-4">
      <div class="flex flex-col gap-3">
        <UiLabel class="font-semibold">IPv4 Addresses</UiLabel>
        <div class="flex items-center gap-2">
          <UiButton variant="outline" size="icon" @click="server.ips = Math.max(1, server.ips - 1)">
            <Icon name="lucide:minus" class="w-4 h-4" />
          </UiButton>
          <div class="flex-1 text-center font-mono font-medium">{{ server.ips }}</div>
          <UiButton variant="outline" size="icon" @click="server.ips++">
            <Icon name="lucide:plus" class="w-4 h-4" />
          </UiButton>
        </div>
      </div>
      <div class="flex flex-col gap-3">
        <UiLabel class="font-semibold">Bandwidth</UiLabel>
        <UiRadioGroup v-model="server.bandwidth" class="flex gap-2">
          <div class="flex items-center space-x-2 border border-border p-2 rounded-lg flex-1 text-center justify-center" :class="{ 'border-primary bg-primary/5': server.bandwidth === '100M' }">
            <UiRadioGroupItem value="100M" id="bw-100" class="sr-only" />
            <UiLabel for="bw-100" class="cursor-pointer font-medium w-full h-full">100M</UiLabel>
          </div>
          <div class="flex items-center space-x-2 border border-border p-2 rounded-lg flex-1 text-center justify-center" :class="{ 'border-primary bg-primary/5': server.bandwidth === '1G' }">
            <UiRadioGroupItem value="1G" id="bw-1g" class="sr-only" />
            <UiLabel for="bw-1g" class="cursor-pointer font-medium w-full h-full">1G</UiLabel>
          </div>
        </UiRadioGroup>
      </div>
    </div>

    <!-- Contract Term -->
    <div class="flex flex-col gap-3">
      <UiLabel class="font-semibold">Contract Term</UiLabel>
      <UiRadioGroup v-model="orderState.contractTerm" class="flex gap-2">
        <div class="flex items-center space-x-2 border border-border p-2 rounded-lg flex-1 text-center justify-center" :class="{ 'border-primary bg-primary/5': orderState.contractTerm === '3yr' }">
          <UiRadioGroupItem value="3yr" id="term-3yr" class="sr-only" />
          <UiLabel for="term-3yr" class="cursor-pointer font-medium text-xs w-full h-full">3 Yr</UiLabel>
        </div>
        <div class="flex items-center space-x-2 border border-border p-2 rounded-lg flex-1 text-center justify-center" :class="{ 'border-primary bg-primary/5': orderState.contractTerm === '1yr' }">
          <UiRadioGroupItem value="1yr" id="term-1yr" class="sr-only" />
          <UiLabel for="term-1yr" class="cursor-pointer font-medium text-xs w-full h-full">1 Yr</UiLabel>
        </div>
        <div class="flex items-center space-x-2 border border-border p-2 rounded-lg flex-1 text-center justify-center" :class="{ 'border-primary bg-primary/5': orderState.contractTerm === 'm2m' }">
          <UiRadioGroupItem value="m2m" id="term-m2m" class="sr-only" />
          <UiLabel for="term-m2m" class="cursor-pointer font-medium text-xs w-full h-full">M2M</UiLabel>
        </div>
      </UiRadioGroup>
    </div>

    <!-- Consent Classes (Conditional) -->
    <div v-if="server.tier === 'Manage' || server.tier === 'Manage+'" class="flex flex-col gap-2 p-3 bg-destructive/5 border border-destructive/20 rounded-lg text-sm">
      <div class="font-medium flex items-center gap-2 text-destructive">
        <Icon name="lucide:shield-alert" class="w-4 h-4" />
        Automated Actions Consent
      </div>
      <p class="text-muted-foreground text-xs mb-2">Since you selected a managed tier, our AI will automatically resolve issues. Select what it is allowed to do without asking first:</p>
      
      <div class="space-y-2">
        <div class="flex items-center space-x-2">
          <UiCheckbox id="consent-restart" v-model="server.consentClasses.restart" />
          <UiLabel for="consent-restart" class="text-xs cursor-pointer">Restart a hung service</UiLabel>
        </div>
        <div class="flex items-center space-x-2">
          <UiCheckbox id="consent-disk" v-model="server.consentClasses.freeDisk" />
          <UiLabel for="consent-disk" class="text-xs cursor-pointer">Free disk space (rotate/delete old logs)</UiLabel>
        </div>
        <div class="flex items-center space-x-2">
          <UiCheckbox id="consent-kill" v-model="server.consentClasses.killRunaway" />
          <UiLabel for="consent-kill" class="text-xs cursor-pointer">Kill a runaway process (>X% CPU for >N min)</UiLabel>
        </div>
        <div class="flex items-center space-x-2">
          <UiCheckbox id="consent-patch" v-model="server.consentClasses.patch" />
          <UiLabel for="consent-patch" class="text-xs cursor-pointer">Apply security patches</UiLabel>
        </div>
      </div>
    </div>

    <!-- Confirm Button -->
    <UiButton class="w-full mt-2" size="lg" @click="handleConfirm">
      Confirm Configuration
    </UiButton>
  </div>
</template>
