<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'

const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const verificationState = ref<'idle' | 'sent' | 'verified'>('idle')
const verificationCode = ref('')

const sendCode = () => {
  verificationState.value = 'sent'
}

const verifyCode = () => {
  if (verificationCode.value.length === 6) {
    verificationState.value = 'verified'
  }
}

const handleNext = () => {
  addMessage('user', `Contact info verified: ${orderState.value.contact.email}`)
  advanceTo('tax_reseller')
}
</script>

<template>
  <div class="flex flex-col gap-6 w-full">
    <div class="text-center pb-2 border-b border-border">
      <h3 class="font-semibold text-lg">Contact Info</h3>
      <p class="text-sm text-muted-foreground">Just a few details to save your spot.</p>
    </div>

    <div class="flex flex-col gap-4">
      <div class="flex flex-col gap-1.5">
        <UiLabel for="email">Email</UiLabel>
        <div class="flex gap-2">
          <UiInput id="email" v-model="orderState.contact.email" type="email" placeholder="you@example.com" :disabled="verificationState !== 'idle'" class="flex-1" />
          <UiButton v-if="verificationState === 'idle'" @click="sendCode" :disabled="!orderState.contact.email" variant="secondary">Send Code</UiButton>
        </div>
      </div>

      <Transition name="fade">
        <div v-if="verificationState === 'sent'" class="flex flex-col gap-1.5 p-3 bg-muted/50 rounded-lg border border-border">
          <UiLabel for="code" class="text-xs">Enter the 6-digit code sent to your email</UiLabel>
          <div class="flex gap-2">
            <UiInput id="code" v-model="verificationCode" placeholder="123456" class="font-mono tracking-widest text-center" :maxlength="6" />
            <UiButton @click="verifyCode" :disabled="verificationCode.length !== 6">Verify</UiButton>
          </div>
        </div>
      </Transition>

      <Transition name="fade">
        <div v-if="verificationState === 'verified'" class="flex items-center gap-2 text-primary text-sm font-medium">
          <Icon name="lucide:check-circle-2" class="w-4 h-4" />
          Email verified. You'll set your password when you log in to your dashboard.
        </div>
      </Transition>

      <div class="flex flex-col gap-1.5 mt-2">
        <UiLabel for="phone">Phone Number</UiLabel>
        <UiInput id="phone" v-model="orderState.contact.phone" type="tel" placeholder="+1 (555) 000-0000" />
      </div>

      <div class="flex flex-col gap-1.5">
        <UiLabel for="name">Full Name</UiLabel>
        <UiInput id="name" v-model="orderState.contact.name" placeholder="Jane Doe" />
      </div>

      <div class="flex flex-col gap-1.5">
        <UiLabel for="company">Company (Optional)</UiLabel>
        <UiInput id="company" v-model="orderState.contact.company" placeholder="Acme Corp" />
      </div>
    </div>

    <UiButton 
      class="w-full mt-2" 
      size="lg" 
      @click="handleNext" 
      :disabled="verificationState !== 'verified' || !orderState.contact.phone || !orderState.contact.name"
    >
      Continue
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
