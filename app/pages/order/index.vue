<script setup lang="ts">
import { useOrderVera } from '~/composables/useOrderVera'
import { ensureGuestSession } from '~/composables/useGuestSession'
import PersonasVeraOverlay from '~/components/personas/VeraOverlay.vue'
import { onMounted, ref, watch, nextTick } from 'vue'

definePageMeta({ layout: 'v1' })

const route = useRoute()
// useOrderVera returns the same shape as useOrderChatMachine AND provides
// OrderPhaseKey so useVera prepends "[Order phase: <phase>]" inside the overlay.
const { messages, reset, setIntent, setRentChoice, currentPhase } = useOrderVera()
const bottomAnchor = ref<HTMLElement | null>(null)

watch(() => messages.value.length, () => {
  nextTick(() => {
    bottomAnchor.value?.scrollIntoView({ behavior: 'smooth' })
  })
}, { flush: 'post' })

onMounted(() => {
  reset()

  // Direct-landing on /order (no prior visit to /) still needs a guest JWT
  // for the wizard's askQuestion + the overlay's send. No-op if cached.
  ensureGuestSession().catch((e) => console.error('[guest session]', e))

  // Deep-link: /order?intent=rent&sku=hardware-basic-ssd
  // Jumps straight to rent_choice with the given SKU pre-selected.
  if (route.query.intent === 'rent' && typeof route.query.sku === 'string') {
    setIntent('rent')
    setRentChoice({ sku: route.query.sku as string, displayName: '', monthlyCents: 0 })
    currentPhase.value = 'rent_choice'
  }
})
</script>

<template>
  <ChatShell>
    <template #header-left>
      <NuxtLink to="/" class="flex items-center hover:opacity-80 transition-opacity">
        <AppLogo class="h-8 w-auto" />
      </NuxtLink>
    </template>

    <template #header-center>
      <ChatRunningQuoteBar />
    </template>

    <template #header-right>
      <UiButton variant="ghost" size="icon-sm" title="Reset Chat" @click="reset">
        <Icon name="lucide:rotate-ccw" class="w-4 h-4" />
      </UiButton>
    </template>

    <template #messages>
      <ChatStepRenderer
        v-for="msg in messages"
        :key="msg.id"
        :message="msg"
      />
      <!-- Invisible anchor for auto-scrolling -->
      <div ref="bottomAnchor" class="h-1"></div>
    </template>

    <template #input>
      <ChatInputArea />
    </template>
  </ChatShell>
  <PersonasVeraOverlay />
</template>
