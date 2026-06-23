<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'

const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const billingMode = computed<'same' | 'custom'>({
  get: () => orderState.value.billingSameAsShipping ? 'same' : 'custom',
  set: value => {
    orderState.value.billingSameAsShipping = value === 'same'

    if (value === 'same') {
      orderState.value.billingAddress = { ...orderState.value.shipping }
      return
    }

    const currentBilling = orderState.value.billingAddress
    const shipping = orderState.value.shipping
    const matchesShipping = JSON.stringify(currentBilling) === JSON.stringify(shipping)

    if (matchesShipping) {
      orderState.value.billingAddress = {
        street: '',
        city: '',
        state: '',
        zip: '',
        country: shipping.country || 'United States'
      }
    }
  }
})

const isValid = computed(() => {
  if (orderState.value.billingSameAsShipping) {
    return !!orderState.value.shipping.street && !!orderState.value.shipping.city && !!orderState.value.shipping.state && !!orderState.value.shipping.zip
  }

  const billing = orderState.value.billingAddress
  return !!billing.street && !!billing.city && !!billing.state && !!billing.zip
})

watchEffect(() => {
  if (orderState.value.billingSameAsShipping) {
    orderState.value.billingAddress = { ...orderState.value.shipping }
  }
})

function submit() {
  if (!isValid.value) {
    return
  }

  if (orderState.value.billingSameAsShipping) {
    orderState.value.billingAddress = { ...orderState.value.shipping }
    addMessage('user', 'Billing address matches the shipping address', 'text')
  } else {
    const billing = orderState.value.billingAddress
    addMessage('user', `Billing address: ${billing.street}, ${billing.city}, ${billing.state} ${billing.zip}`, 'text')
  }

  advanceTo('review')
}
</script>

<template>
  <div class="flex flex-col gap-3 px-2">
    <div class="rounded-xl border border-border bg-background/70 px-3 py-3">
      <div class="mb-3">
        <p class="text-sm font-medium text-foreground">
          Which billing address should we use?
        </p>
        <p class="text-xs text-muted-foreground">
          Reuse the shipping address or provide a different address for invoice and card verification.
        </p>
      </div>

      <div class="grid gap-2 sm:grid-cols-2">
        <UiButton
          :variant="billingMode === 'same' ? 'default' : 'outline'"
          class="justify-start"
          @click="billingMode = 'same'"
        >
          Same as shipping
        </UiButton>
        <UiButton
          :variant="billingMode === 'custom' ? 'default' : 'outline'"
          class="justify-start"
          @click="billingMode = 'custom'"
        >
          Use a different billing address
        </UiButton>
      </div>
    </div>

    <div
      v-if="!orderState.billingSameAsShipping"
      class="grid grid-cols-2 gap-2"
    >
      <UiInput
        v-model="orderState.billingAddress.street"
        placeholder="Billing street"
        class="col-span-2 h-10 text-sm"
      />
      <UiInput
        v-model="orderState.billingAddress.city"
        placeholder="City"
        class="h-10 text-sm"
      />
      <UiInput
        v-model="orderState.billingAddress.state"
        placeholder="State"
        class="h-10 text-sm"
      />
      <UiInput
        v-model="orderState.billingAddress.zip"
        placeholder="ZIP"
        class="h-10 text-sm"
      />
      <UiInput
        v-model="orderState.billingAddress.country"
        placeholder="Country"
        class="h-10 text-sm"
      />
    </div>

    <UiButton
      size="sm"
      :disabled="!isValid"
      @click="submit"
    >
      Continue to review
    </UiButton>
  </div>
</template>
