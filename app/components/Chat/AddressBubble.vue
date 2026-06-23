<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'

const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const handleNext = () => {
  addMessage('user', `Shipping from: ${orderState.value.shipping.city}, ${orderState.value.shipping.state}`)
  advanceTo('pay')
  addMessage('vera', "Got it. Review the summary below and let's lock it in.")
}
</script>

<template>
  <div class="flex flex-col gap-6 w-full">
    <div class="text-center pb-2 border-b border-border">
      <h3 class="font-semibold text-lg">Shipping Address</h3>
      <p class="text-sm text-muted-foreground">Where are you shipping the server from?</p>
    </div>

    <div class="flex flex-col gap-4">
      <div class="flex flex-col gap-1.5">
        <UiLabel for="street">Street Address</UiLabel>
        <UiInput id="street" v-model="orderState.shipping.street" placeholder="123 Datacenter Way" />
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div class="flex flex-col gap-1.5">
          <UiLabel for="city">City</UiLabel>
          <UiInput id="city" v-model="orderState.shipping.city" placeholder="Austin" />
        </div>
        <div class="flex flex-col gap-1.5">
          <UiLabel for="state">State / Province</UiLabel>
          <UiInput id="state" v-model="orderState.shipping.state" placeholder="TX" />
        </div>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div class="flex flex-col gap-1.5">
          <UiLabel for="zip">ZIP / Postal Code</UiLabel>
          <UiInput id="zip" v-model="orderState.shipping.zip" placeholder="78701" />
        </div>
        <div class="flex flex-col gap-1.5">
          <UiLabel for="country">Country</UiLabel>
          <UiInput id="country" v-model="orderState.shipping.country" placeholder="United States" />
        </div>
      </div>
    </div>

    <UiButton 
      class="w-full mt-2" 
      size="lg" 
      @click="handleNext" 
      :disabled="!orderState.shipping.street || !orderState.shipping.city || !orderState.shipping.state || !orderState.shipping.zip"
    >
      Review Order
    </UiButton>
  </div>
</template>
