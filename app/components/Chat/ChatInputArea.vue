<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'

const {
  askQuestion,
  currentPhase,
  goBack,
  hasDynamicWidget,
  phaseHistory,
  showFreeformInput
} = useOrderChatMachine()

const questionText = ref('')

function handleAsk() {
  if (!questionText.value.trim()) {
    return
  }

  askQuestion(questionText.value)
  questionText.value = ''
}
</script>

<template>
  <div class="w-full space-y-3">
    <div
      v-if="hasDynamicWidget"
      class="rounded-2xl border border-border bg-card p-3 shadow-lg"
    >
      <div class="flex items-start gap-2">
        <UiButton
          v-if="phaseHistory.length > 0"
          variant="secondary"
          size="icon"
          class="shrink-0 text-muted-foreground self-center"
          title="Go back"
          @click="goBack"
        >
          <Icon
            name="lucide:chevron-left"
            class="w-5 h-5"
          />
        </UiButton>

        <div class="min-w-0 flex-1 overflow-x-hidden">
          <Transition
            mode="out-in"
            name="fade"
          >
            <div :key="currentPhase">
              <ChatIntentInput v-if="currentPhase === 'intent'" />
              <!-- Rent path phases -->
              <OrderRentBrowsePhase v-else-if="currentPhase === 'rent_browse'" />
              <OrderRentChoicePhase v-else-if="currentPhase === 'rent_choice'" />
              <OrderRentUpsellTierPhase v-else-if="currentPhase === 'rent_upsell_tier'" />
              <OrderRentUpsellIpsPhase v-else-if="currentPhase === 'rent_upsell_ips'" />
              <!-- Ship path phases -->
              <ChatServerQuantityInput v-else-if="currentPhase === 'server_quantity'" />
              <ChatUSizeInput v-else-if="currentPhase === 'config_u_size'" />
              <ChatPowerInput v-else-if="currentPhase === 'config_power'" />
              <ChatIpsInput v-else-if="currentPhase === 'config_ips'" />
              <ChatBandwidthInput v-else-if="currentPhase === 'config_bandwidth'" />
              <ChatTierInput v-else-if="currentPhase === 'config_tier'" />
              <ChatOobInput v-else-if="currentPhase === 'config_oob'" />
              <ChatConsentInput v-else-if="currentPhase === 'config_consent'" />
              <ChatTermInput v-else-if="currentPhase === 'config_term'" />
              <ChatLaborDisclosureInput v-else-if="currentPhase === 'labor_disclosure'" />
              <ChatContactEmailInput v-else-if="currentPhase === 'contact_email'" />
              <ChatContactCodeInput v-else-if="currentPhase === 'contact_verify'" />
              <ChatContactPhoneInput v-else-if="currentPhase === 'contact_phone'" />
              <ChatContactNameInput v-else-if="currentPhase === 'contact_name'" />
              <ChatContactCompanyInput v-else-if="currentPhase === 'contact_company'" />
              <ChatTaxResellerInput v-else-if="currentPhase === 'tax_reseller'" />
              <ChatTaxUploadInput v-else-if="currentPhase === 'tax_upload'" />
              <ChatTaxTosInput v-else-if="currentPhase === 'tax_tos'" />
              <ChatShippingInput v-else-if="currentPhase === 'shipping'" />
              <ChatPayInput v-else-if="currentPhase === 'pay'" />
              <ChatBillingAddressInput v-else-if="currentPhase === 'billing_address'" />
              <ChatOrderReviewInput v-else-if="currentPhase === 'review'" />
              <ChatConfirmPayInput v-else-if="currentPhase === 'confirm'" />
              <div
                v-else
                class="flex items-center justify-center py-4 text-sm text-muted-foreground"
              >
                Please continue above.
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </div>

    <div
      v-if="showFreeformInput"
      class="vera-input-container"
    >
      <UiInput
        v-model="questionText"
        class="flex-1 border-0 bg-transparent px-0 text-base shadow-none focus-visible:ring-0 placeholder:text-muted-foreground/60"
        placeholder="Ask Vera a question..."
        @keyup.enter="handleAsk"
      />
      <UiButton
        class="shrink-0 rounded-full bg-primary"
        size="icon"
        @click="handleAsk"
      >
        <Icon
          class="w-4 h-4"
          name="lucide:send"
        />
      </UiButton>
    </div>
  </div>
</template>

<style scoped>
.vera-input-container {
  display: flex;
  align-items: center;
  width: 100%;
  border-radius: 9999px;
  padding: 0.625rem 0.625rem 0.625rem 1.5rem;
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

/* Dark mode styles */
:root.dark .vera-input-container {
  background: rgba(9, 10, 15, 0.65);
  border: 1px solid color-mix(in srgb, var(--ui-primary) 20%, transparent);
  box-shadow: 0 4px 30px rgba(0, 0, 0, 0.3), inset 0 0 10px color-mix(in srgb, var(--ui-primary) 3%, transparent);
}

:root.dark .vera-input-container:focus-within {
  border-color: color-mix(in srgb, var(--ui-primary) 50%, transparent);
  box-shadow: 
    0 0 25px color-mix(in srgb, var(--ui-primary) 25%, transparent), 
    inset 0 0 10px color-mix(in srgb, var(--ui-primary) 10%, transparent),
    0 8px 30px rgba(0, 0, 0, 0.4);
  transform: translateY(-1px);
}

/* Light mode styles */
:root:not(.dark) .vera-input-container {
  background: rgba(255, 255, 255, 0.75);
  border: 1px solid color-mix(in srgb, var(--ui-primary) 25%, transparent);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05), inset 0 0 10px color-mix(in srgb, var(--ui-primary) 2%, transparent);
}

:root:not(.dark) .vera-input-container:focus-within {
  border-color: color-mix(in srgb, var(--ui-primary) 50%, transparent);
  box-shadow: 
    0 0 20px color-mix(in srgb, var(--ui-primary) 20%, transparent), 
    inset 0 0 8px color-mix(in srgb, var(--ui-primary) 8%, transparent),
    0 6px 20px rgba(0, 0, 0, 0.08);
  transform: translateY(-1px);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
