<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'

const { currentPhase, advanceTo, addMessage } = useOrderChatMachine()

const handleIntent = (choice: string) => {
  if (choice === 'lets_go') {
    addMessage('user', "Let's go")
    advanceTo('server_quantity')
  } else {
    addMessage('user', "Tell me more")
    addMessage('vera', "This is the physical colo order flow. You can configure your servers here.")
  }
}

// More handlers will be added for other phases
</script>

<template>
  <div class="w-full bg-card border border-border shadow-lg rounded-2xl p-4 transition-all duration-300">
    <Transition name="fade" mode="out-in">
      <!-- Intent Phase -->
      <div v-if="currentPhase === 'intent'" key="intent" class="flex flex-col gap-3">
        <p class="text-sm text-muted-foreground text-center mb-1">Ready to get started?</p>
        <div class="flex gap-3 justify-center">
          <UiButton variant="outline" @click="handleIntent('tell_more')">Tell me more</UiButton>
          <UiButton @click="handleIntent('lets_go')">Let's go</UiButton>
        </div>
      </div>

      <!-- Config Phase -->
      <div v-else-if="currentPhase === 'server_quantity'" key="config">
        <!-- Will be replaced by BundleConfigBubble -->
        <ChatBundleConfigBubble />
      </div>

      <!-- Labor Disclosure -->
      <div v-else-if="currentPhase === 'labor_disclosure'" key="labor">
        <ChatLaborDisclosureBubble />
      </div>

      <!-- Contact Phase -->
      <div v-else-if="currentPhase === 'contact_email'" key="contact">
        <ChatContactBubble />
      </div>

      <!-- Tax Phase -->
      <div v-else-if="currentPhase === 'tax_reseller'" key="tax">
        <ChatTaxBubble />
      </div>

      <!-- Shipping Phase -->
      <div v-else-if="currentPhase === 'shipping'" key="shipping">
        <ChatAddressBubble />
      </div>

      <!-- Pay Phase -->
      <div v-else-if="currentPhase === 'pay'" key="pay">
        <ChatSummaryCard />
      </div>

      <!-- Handoff Phase -->
      <div v-else-if="currentPhase === 'complete'" key="handoff" class="text-center py-6 flex flex-col items-center gap-4">
        <div class="h-16 w-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-2">
          <Icon name="lucide:check-circle-2" class="w-8 h-8" />
        </div>
        <div>
          <h3 class="text-xl font-bold">Payment Successful</h3>
          <p class="text-muted-foreground mt-1">Redirecting to your dashboard...</p>
        </div>
      </div>
    </Transition>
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
  transform: translateY(10px);
}
</style>
