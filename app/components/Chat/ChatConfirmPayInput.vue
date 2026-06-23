<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'

const { addMessage, advanceTo, orderState } = useOrderChatMachine()
const router = useRouter()
const isCheckingOut = ref(false)

const totalCost = computed(() => {
  let total = 0

  for (const server of orderState.value.servers) {
    total += Math.max(0, server.uSize - 1) * 4.99
    total += server.ips * 4.99

    if (server.bandwidth === '1G') {
      total += 9.99
    }

    if (server.tier === 'Watch') {
      total += 4.99
    } else if (server.tier === 'Manage') {
      total += 14.99
    } else if (server.tier === 'Manage+') {
      total += 19.99
    }

    if (server.oobAddon) {
      total += 9.99
    }
  }

  return total
})

function handleCheckout() {
  isCheckingOut.value = true

  window.setTimeout(() => {
    addMessage('user', 'Payment submitted', 'text')
    advanceTo('complete')
    router.push('/order/success')
  }, 1200)
}
</script>

<template>
  <div class="flex flex-col gap-3 px-2">
    <div class="rounded-xl border border-border bg-background/70 px-4 py-3">
      <p class="text-sm font-medium text-foreground">
        Final total
      </p>
      <p class="mt-1 text-2xl font-semibold text-primary">
        ${{ totalCost.toFixed(2) }}/mo
      </p>
      <p class="mt-1 text-xs text-muted-foreground">
        This prototype simulates the payment step and then takes you into onboarding.
      </p>
    </div>

    <UiButton
      :disabled="isCheckingOut"
      @click="handleCheckout"
    >
      <span v-if="!isCheckingOut">Pay and start onboarding</span>
      <span
        v-else
        class="inline-flex items-center gap-2"
      >
        <Icon
          name="lucide:loader-2"
          class="h-4 w-4 animate-spin"
        />
        Processing payment
      </span>
    </UiButton>
  </div>
</template>
