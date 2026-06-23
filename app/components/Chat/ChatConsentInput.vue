<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'
import { computed } from 'vue'

const { orderState, advanceTo, addMessage } = useOrderChatMachine()

const hasConsent = computed(() => {
  const consents = orderState.value.servers[0]?.consentClasses
  if (!consents) return false
  return consents.restart && consents.freeDisk && consents.killRunaway && consents.patch
})

const submit = () => {
  if (!hasConsent.value) {
    addMessage('user', 'Confirm Actions', 'text')
    setTimeout(() => {
      addMessage('vera', "I'd love to move forward, but I really need you to check all the actions so I can fully manage your server!", 'text')
    }, 400)
    return
  }
  addMessage('user', 'Consent confirmed', 'text')
  advanceTo('config_term')
}

// Map across all servers for simplicity in UI, real app might do per-server tab
const toggleAll = (key: keyof typeof orderState.value.servers[0]['consentClasses'], val: boolean) => {
  orderState.value.servers.forEach(s => s.consentClasses[key] = val)
}
// Computed properties for v-model bindings
const restartConsent = computed({
  get: () => !!orderState.value.servers[0]?.consentClasses.restart,
  set: (val: boolean) => toggleAll('restart', val)
})

const freeDiskConsent = computed({
  get: () => !!orderState.value.servers[0]?.consentClasses.freeDisk,
  set: (val: boolean) => toggleAll('freeDisk', val)
})

const killRunawayConsent = computed({
  get: () => !!orderState.value.servers[0]?.consentClasses.killRunaway,
  set: (val: boolean) => toggleAll('killRunaway', val)
})

const patchConsent = computed({
  get: () => !!orderState.value.servers[0]?.consentClasses.patch,
  set: (val: boolean) => toggleAll('patch', val)
})
</script>
<template>
  <div class="flex flex-col gap-2 w-full h-full px-2">
    <div class="grid grid-cols-2 gap-2 text-xs">
      <div class="flex items-center space-x-2">
        <UiCheckbox
          id="c-restart"
          v-model="restartConsent"
        />
        <UiLabel
          for="c-restart"
          class="cursor-pointer"
        >Restart hung service</UiLabel>
      </div>
      <div class="flex items-center space-x-2">
        <UiCheckbox
          id="c-disk"
          v-model="freeDiskConsent"
        />
        <UiLabel
          for="c-disk"
          class="cursor-pointer"
        >Free disk space</UiLabel>
      </div>
      <div class="flex items-center space-x-2">
        <UiCheckbox
          id="c-kill"
          v-model="killRunawayConsent"
        />
        <UiLabel
          for="c-kill"
          class="cursor-pointer"
        >Kill runaway processes</UiLabel>
      </div>
      <div class="flex items-center space-x-2">
        <UiCheckbox
          id="c-patch"
          v-model="patchConsent"
        />
        <UiLabel
          for="c-patch"
          class="cursor-pointer"
        >Apply security patches</UiLabel>
      </div>
    </div>
    <div class="flex items-center justify-between mt-1">
      <span
        v-if="!hasConsent"
        class="text-[10px] text-destructive"
      >All selections required.</span>
      <span
        v-else
        class="text-[10px] text-muted-foreground"
      >AI auto-resolves selected issues.</span>
      <UiButton
        size="sm"
        @click="submit"
      >Confirm Actions</UiButton>
    </div>
  </div>
</template>
