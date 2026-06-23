<!--
  AI-extended component.
  Floating Vera chat overlay for customer-side pages.
  Designer-authored replacement welcome — see brief at
  docs/design/briefs/persona-overlays.md on vue-prototype branch.
-->
<script setup lang="ts">
import { useVera } from '~/composables/useVera'
import PersonaShell from './PersonaShell.vue'
import PopupStack from './PopupStack.vue'

const { messages, pending, error, popupRefs, send, clear } = useVera()
</script>

<template>
  <PersonaShell
    persona="vera"
    label="Vera"
    :messages="messages"
    :pending="pending"
    :error="error"
    @send="send"
    @clear="clear"
  >
    <template #footer-above-composer>
      <PopupStack :refs="popupRefs" />
    </template>
  </PersonaShell>
</template>
