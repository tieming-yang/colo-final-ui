<script setup lang="ts">
import { useOrderChatMachine } from '~/composables/useOrderChatMachine'

const { advanceTo, addMessage, setIntent } = useOrderChatMachine()

function chooseShip() {
  setIntent('ship')
  addMessage('user', "I'll ship my own server.", 'text')
  advanceTo('server_quantity')
}

function chooseRent() {
  setIntent('rent')
  addMessage('user', 'Rent one from you.', 'text')
  advanceTo('rent_browse')
}
</script>

<template>
  <div class="flex flex-col gap-3 w-full">
    <p class="text-sm text-muted-foreground text-center">
      Are you bringing your own server, or renting one of ours?
    </p>
    <div class="flex gap-3">
      <UiButton variant="outline" class="flex-1 h-12" @click="chooseShip">
        Ship my own server
      </UiButton>
      <UiButton class="flex-1 h-12" @click="chooseRent">
        Rent one from you
      </UiButton>
    </div>
  </div>
</template>
