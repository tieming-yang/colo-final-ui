<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'

const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const handleNext = () => {
  addMessage('user', orderState.value.tax.isReseller ? "I'm a reseller and uploaded a certificate." : "Not a reseller. Terms accepted.")
  advanceTo('shipping')
  addMessage('vera', "Great. Where are we shipping from?")
}
</script>

<template>
  <div class="flex flex-col gap-6 w-full">
    <div class="text-center pb-2 border-b border-border">
      <h3 class="font-semibold text-lg">Tax & Legal</h3>
    </div>

    <div class="flex flex-col gap-4">
      <!-- Reseller Checkbox -->
      <div class="flex items-start space-x-3 p-3 border border-border rounded-lg bg-card">
        <UiCheckbox id="reseller" v-model="orderState.tax.isReseller" />
        <div class="grid gap-1.5 leading-none mt-0.5">
          <UiLabel for="reseller" class="font-medium cursor-pointer">I am reselling these services</UiLabel>
          <p class="text-sm text-muted-foreground">Check this if you have a valid resale certificate.</p>
        </div>
      </div>

      <!-- Mock File Upload if Reseller -->
      <Transition name="fade">
        <div v-if="orderState.tax.isReseller" class="flex flex-col gap-2 p-3 border border-dashed border-primary/50 bg-primary/5 rounded-lg">
          <UiLabel class="font-medium">Upload Resale Certificate (PDF/JPG)</UiLabel>
          <div class="flex items-center gap-2">
            <UiButton variant="outline" size="sm">Choose File</UiButton>
            <span class="text-xs text-muted-foreground">No file chosen</span>
          </div>
          <p class="text-[10px] text-muted-foreground">Once verified, you won't pay tax on eligible items. First invoice charges full Texas tax (credited later).</p>
        </div>
      </Transition>

      <!-- ToS Checkbox -->
      <div class="flex items-start space-x-3 p-3 border border-border rounded-lg bg-card mt-2">
        <UiCheckbox id="tos" v-model="orderState.tax.tosAccepted" />
        <div class="grid gap-1.5 leading-none mt-0.5">
          <UiLabel for="tos" class="font-medium cursor-pointer">I agree to the Terms of Service and AUP</UiLabel>
        </div>
      </div>
    </div>

    <UiButton class="w-full mt-2" size="lg" @click="handleNext" :disabled="!orderState.tax.tosAccepted">
      Accept & Continue
    </UiButton>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}
</style>
