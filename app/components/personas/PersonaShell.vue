<!--
  AI-extended component (not authored by designer).
  Generic chat shell used by VeraOverlay, CharlesOverlay, AdamToggle to
  surface real-backed AI personas. Designer-authored replacement welcome —
  see brief at docs/design/briefs/persona-overlays.md on vue-prototype branch.
-->
<script setup lang="ts">
import { ref, watch } from 'vue'

interface Message {
  id: string
  role: string  // 'vera' | 'charles' | 'adam' | 'user'
  text: string
  timestamp: string
}

const props = defineProps<{
  persona: 'vera' | 'charles' | 'adam'
  label: string
  messages: Message[]
  pending: boolean
  error: string | null
  streamingReply?: string
}>()

const emit = defineEmits<{
  send: [message: string]
  clear: []
}>()

const open = ref(false)
const draft = ref('')
const scrollEl = ref<HTMLElement>()

const personaColor = {
  vera:    'var(--color-vera, #d97757)',
  charles: 'var(--color-charles, #6a9bcc)',
  adam:    'var(--color-adam, #788c5d)',
}[props.persona]

function submit() {
  const text = draft.value.trim()
  if (!text) return
  emit('send', text)
  draft.value = ''
}

let rafId = 0
watch(() => [props.messages.length, props.streamingReply], () => {
  cancelAnimationFrame(rafId)
  rafId = requestAnimationFrame(() => {
    scrollEl.value?.scrollTo({ top: scrollEl.value.scrollHeight ?? 0 })
  })
})
</script>

<template>
  <!-- Floating bubble (collapsed) -->
  <button
    v-if="!open"
    class="fixed bottom-4 right-4 w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-white text-xl font-semibold z-50 hover:scale-105 transition"
    :style="{ backgroundColor: personaColor }"
    :aria-label="`Open ${label} chat`"
    @click="open = true"
  >
    {{ persona[0].toUpperCase() }}
  </button>

  <!-- Expanded chat panel -->
  <div
    v-else
    class="fixed bottom-4 right-4 w-96 max-h-[70vh] bg-background border rounded-lg shadow-xl flex flex-col z-50"
  >
    <header
      class="flex items-center justify-between px-4 py-3 rounded-t-lg text-white"
      :style="{ backgroundColor: personaColor }"
    >
      <div class="font-semibold">{{ label }}</div>
      <div class="flex gap-2">
        <button class="text-sm hover:underline" @click="emit('clear')">Clear</button>
        <button class="text-xl leading-none" :aria-label="`Close ${label}`" @click="open = false">×</button>
      </div>
    </header>

    <div ref="scrollEl" class="flex-1 overflow-y-auto p-4 space-y-3 text-sm">
      <p v-if="messages.length === 0 && !streamingReply" class="text-muted-foreground italic">
        Say hi to {{ label }}.
      </p>
      <div
        v-for="m in messages"
        :key="m.id"
        :class="m.role === 'user' ? 'flex justify-end' : 'flex justify-start'"
      >
        <div
          class="max-w-[85%] px-3 py-2 rounded-lg"
          :style="m.role !== 'user' ? { backgroundColor: personaColor + '22' } : {}"
          :class="m.role === 'user' ? 'bg-primary text-primary-foreground' : ''"
        >
          {{ m.text }}
        </div>
      </div>
      <div v-if="streamingReply" class="flex justify-start">
        <div class="max-w-[85%] px-3 py-2 rounded-lg italic" :style="{ backgroundColor: personaColor + '22' }">
          {{ streamingReply }}
        </div>
      </div>
      <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
    </div>

    <!-- Optional surface for popup cards, hints, etc. Used by VeraOverlay
         on /order to render <PopupStack>. Most consumers leave this empty. -->
    <slot name="footer-above-composer" />

    <form class="flex gap-2 p-3 border-t" @submit.prevent="submit">
      <input
        v-model="draft"
        :disabled="pending"
        :placeholder="pending ? `${label} is thinking...` : `Ask ${label}…`"
        class="flex-1 px-3 py-2 border rounded bg-background text-sm"
      />
      <button
        type="submit"
        :disabled="pending || !draft.trim()"
        class="px-3 py-2 text-sm rounded text-white disabled:opacity-50"
        :style="{ backgroundColor: personaColor }"
      >
        Send
      </button>
    </form>
  </div>
</template>
