<!--
  AI-extended component (not authored by designer).
  Combined Charles + Adam overlay for admin pages. Charles is default;
  owner can toggle to Adam mode (CSS-isolated to bottom-20 right-4 chip).
  See brief at docs/design/briefs/persona-overlays.md on vue-prototype branch.
-->
<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useCharles } from '~/composables/useCharles'
import { useAdam } from '~/composables/useAdam'
import PersonaShell from './PersonaShell.vue'

const auth = useAuthStore()
const isOwner = computed(() => auth.role === 'owner')
const adamMode = ref(false)

const charles = useCharles()
const adam = useAdam()
</script>

<template>
  <!-- Owner-only Adam-mode toggle chip (positioned above bubble) -->
  <button
    v-if="isOwner"
    class="fixed bottom-20 right-4 px-3 py-1 text-xs rounded-full shadow z-50 transition"
    :class="adamMode ? 'bg-green-600 text-white' : 'bg-muted text-muted-foreground'"
    :title="adamMode ? 'Adam mode active (system level)' : 'Switch to Adam mode'"
    @click="adamMode = !adamMode"
  >
    {{ adamMode ? '🟢 Adam' : 'Adam' }}
  </button>

  <!-- One overlay at a time: Adam if active + owner, otherwise Charles -->
  <PersonaShell
    v-if="adamMode && isOwner"
    persona="adam"
    label="Adam"
    :messages="adam.messages.value"
    :pending="adam.pending.value"
    :error="adam.error.value"
    @send="adam.send"
    @clear="adam.clear"
  />
  <PersonaShell
    v-else
    persona="charles"
    label="Charles"
    :messages="charles.messages.value"
    :streaming-reply="charles.streamingReply.value"
    :pending="charles.pending.value"
    :error="charles.error.value"
    @send="charles.send"
    @clear="charles.clear"
  />
</template>
