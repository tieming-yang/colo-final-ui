<script setup lang="ts">
import type { ChatMessage } from '~/composables/useOrderChatMachine'

const props = defineProps<{
  message: ChatMessage
}>()
const { elaborateOnMessage } = useOrderChatMachine()
</script>

<template>
  <ChatBubble :role="message.role" :timestamp="message.timestamp">
    <template v-if="message.type === 'text'">
      <div class="relative">
        <span>{{ message.content }}</span>
        <button
          v-if="props.message.role === 'vera' && props.message.helpText"
          class="ml-2 inline-flex h-5 w-5 items-center justify-center rounded-full border border-border/70 bg-background/70 text-[11px] font-semibold text-muted-foreground transition hover:border-primary/30 hover:text-primary"
          type="button"
          @click="elaborateOnMessage(props.message)"
        >
          ?
        </button>
      </div>
    </template>
    <template v-else-if="message.type === 'structured'">
      <div class="min-w-[280px] sm:min-w-[400px]">
        <!-- Fallback text inside bubble if any -->
        <p v-if="message.content" class="mb-4">{{ message.content }}</p>

        <!-- Dynamic Components based on phase -->
        <div class="bg-background text-foreground rounded-xl border border-border p-4 shadow-sm">
          <ChatLaborDisclosureBubble v-if="message.structuredType === 'labor_disclosure'" />
          <div v-else>Unknown structured step: {{ message.structuredType }}</div>
        </div>
      </div>
    </template>
  </ChatBubble>
</template>
