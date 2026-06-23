<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  publicAssistantPromptPresets,
  publicAssistantRoutes,
  publicAssistantSeedMessages
} from '~/data/public-assistant'

type RouteSuggestion = (typeof publicAssistantRoutes)[number]
type RouteSuggestionId = RouteSuggestion['id']
type ChatMessage = {
  id: string
  role: 'assistant' | 'user'
  author: string
  text: string
  routeIds?: RouteSuggestionId[]
}

const route = useRoute()

const isOpen = ref(false)
const draftMessage = ref('')
const messages = ref<ChatMessage[]>(publicAssistantSeedMessages.map(message => ({
  ...message,
  routeIds: message.routeIds ? [...message.routeIds] : undefined
})))

const routeMap = new Map<RouteSuggestionId, RouteSuggestion>(
  publicAssistantRoutes.map(entry => [entry.id, entry])
)

const hasUserMessages = computed(() => {
  return messages.value.some(message => message.role === 'user')
})

const draftRouteSuggestions = computed(() => {
  return findRouteSuggestions(draftMessage.value)
})

const visiblePromptPresets = computed(() => {
  return publicAssistantPromptPresets.slice(0, 4)
})

function normalizeText(text: string) {
  return text.trim().toLowerCase()
}

function findRouteSuggestions(text: string) {
  const normalized = normalizeText(text)

  if (!normalized) {
    return [] as RouteSuggestion[]
  }

  const matched = publicAssistantRoutes.filter(routeEntry => {
    return routeEntry.keywords.some(keyword => normalized.includes(keyword))
  })

  return matched.slice(0, 3)
}

function buildAssistantReply(text: string) {
  const normalized = normalizeText(text)
  const routeSuggestions = findRouteSuggestions(text)

  if (/pricing|price|cost|billing|plan/.test(normalized)) {
    return {
      text: 'The fastest way to compare recurring support, remote hands, bandwidth, and recovery options is the pricing page. If you already know the footprint, you can jump straight into the order flow.',
      routeIds: (routeSuggestions.length ? routeSuggestions : [routeMap.get('pricing')!, routeMap.get('order')!]).map(entry => entry.id)
    }
  }

  if (/order|quote|rack|power|bandwidth|colo|deploy/.test(normalized)) {
    return {
      text: 'I can route you into the quote flow now. The order page is where you define rack space, power, bandwidth, and managed support, and pricing is the best place to compare the plan before you commit.',
      routeIds: (routeSuggestions.length ? routeSuggestions : [routeMap.get('order')!, routeMap.get('pricing')!]).map(entry => entry.id)
    }
  }

  if (/onboard|sign up|signup|register|new account|get started/.test(normalized)) {
    return {
      text: 'For new customers, start with sign up so the onboarding flow has an account context. If you want to understand what you are signing up for first, pricing is the best companion page.',
      routeIds: (routeSuggestions.length ? routeSuggestions : [routeMap.get('signup')!, routeMap.get('pricing')!]).map(entry => entry.id)
    }
  }

  if (/sign in|signin|log in|login|workspace|account/.test(normalized)) {
    return {
      text: 'If you already have access, go to sign in and continue into the workspace. If you are still evaluating, pricing and order are the public routes that explain the next operational step.',
      routeIds: (routeSuggestions.length ? routeSuggestions : [routeMap.get('signin')!, routeMap.get('pricing')!]).map(entry => entry.id)
    }
  }

  if (/security|audit|approval|mfa|access|recovery/.test(normalized)) {
    return {
      text: 'Security is built into the operational flow through approvals, recovery access context, and customer-visible audit history. Pricing explains the managed layers, and the order flow captures the footprint that those controls apply to.',
      routeIds: (routeSuggestions.length ? routeSuggestions : [routeMap.get('pricing')!, routeMap.get('order')!]).map(entry => entry.id)
    }
  }

  if (/support|human|expert|help/.test(normalized)) {
    return {
      text: 'I can explain the self-serve ordering path, or point you to sign in if you already have a workspace and need support continuity. Pricing also shows where managed support and expert escalation fit.',
      routeIds: (routeSuggestions.length ? routeSuggestions : [routeMap.get('signin')!, routeMap.get('pricing')!]).map(entry => entry.id)
    }
  }

  return {
    text: 'I can help you choose a plan, explain pricing, map the onboarding flow, or send you directly to order or sign in when you are ready.',
    routeIds: (routeSuggestions.length ? routeSuggestions : [routeMap.get('pricing')!, routeMap.get('order')!]).map(entry => entry.id)
  }
}

function toggleOpen() {
  isOpen.value = !isOpen.value
}

function openAssistant() {
  isOpen.value = true
}

function closeAssistant() {
  isOpen.value = false
}

function appendAssistantMessage(text: string, routeIds: RouteSuggestionId[] = []) {
  messages.value.push({
    id: `assistant-${Date.now()}-${messages.value.length}`,
    role: 'assistant',
    author: 'Colo AI',
    text,
    routeIds
  })
}

function sendMessage(prefilledText?: string) {
  const text = (prefilledText ?? draftMessage.value).trim()

  if (!text) {
    return
  }

  openAssistant()

  messages.value.push({
    id: `user-${Date.now()}-${messages.value.length}`,
    role: 'user',
    author: 'Guest',
    text
  })
  draftMessage.value = ''

  const reply = buildAssistantReply(text)

  window.setTimeout(() => {
    appendAssistantMessage(reply.text, reply.routeIds)
  }, 180)
}

function submitPrompt(prompt: string) {
  sendMessage(prompt)
}

function routeSuggestionsForMessage(message: ChatMessage) {
  return (message.routeIds ?? []).map(routeId => routeMap.get(routeId)).filter(Boolean) as RouteSuggestion[]
}

async function goToRoute(routeEntry: RouteSuggestion) {
  await navigateTo(routeEntry.to)
}
</script>

<template>
  <div class="pointer-events-none fixed inset-0 z-[75]">
    <Transition
      enter-active-class="transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
      enter-from-class="translate-y-4 scale-[0.98] opacity-0"
      enter-to-class="translate-y-0 scale-100 opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="translate-y-0 scale-100 opacity-100"
      leave-to-class="translate-y-4 scale-[0.98] opacity-0"
    >
      <div
        v-if="isOpen"
        class="pointer-events-auto absolute inset-x-4 bottom-24 top-[5.5rem] sm:left-auto sm:right-5 sm:top-auto sm:h-[calc(100svh-7.5rem)] sm:w-[26rem]"
      >
        <div
          class="flex h-full min-h-0 flex-col overflow-hidden rounded-[1.9rem] border border-default bg-default/95 shadow-[0_20px_80px_rgba(0,0,0,0.22)] backdrop-blur-2xl"
        >
          <div class="shrink-0 border-b border-default px-4 pb-3 pt-4 sm:px-5">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="text-[11px] font-medium uppercase tracking-[0.2em] text-dimmed">
                  AI customer service
                </p>
         
              </div>

              <UButton
                aria-label="Close AI customer service chat"
                class="shrink-0 rounded-full border border-default"
                color="neutral"
                icon="i-lucide-x"
                square
                variant="ghost"
                @click="closeAssistant"
              />
            </div>

            <Transition
              enter-active-class="transition duration-200 ease-out"
              enter-from-class="translate-y-1 opacity-0"
              enter-to-class="translate-y-0 opacity-100"
              leave-active-class="transition duration-150 ease-in"
              leave-from-class="translate-y-0 opacity-100"
              leave-to-class="translate-y-1 opacity-0"
            >
              <div
                v-if="draftRouteSuggestions.length"
                class="mt-3 flex flex-wrap gap-2"
              >
                <button
                  v-for="routeEntry in draftRouteSuggestions"
                  :key="routeEntry.id"
                  class="rounded-full border border-default bg-elevated px-3 py-2 text-[12px] font-medium text-highlighted transition hover:bg-default"
                  type="button"
                  @click="goToRoute(routeEntry)"
                >
                  {{ routeEntry.label }}
                </button>
              </div>
            </Transition>
          </div>

          <div class="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
            <div class="space-y-3.5">
              <div
                v-for="message in messages"
                :key="message.id"
                class="flex"
                :class="message.role === 'user' ? 'justify-end' : 'justify-start'"
              >
                <div
                  class="max-w-[88%] rounded-[1.15rem] px-3.5 py-3 shadow-sm"
                  :class="message.role === 'user'
                    ? 'bg-primary text-inverted'
                    : 'border border-default bg-elevated text-default'"
                >
                  <p
                    class="text-[10px] font-medium uppercase tracking-[0.16em]"
                    :class="message.role === 'user' ? 'text-inverted/75' : 'text-dimmed'"
                  >
                    {{ message.author }}
                  </p>
                  <p class="mt-1.5 text-[13px] leading-5">
                    {{ message.text }}
                  </p>

                  <div
                    v-if="routeSuggestionsForMessage(message).length"
                    class="mt-3 flex flex-wrap gap-2"
                  >
                    <button
                      v-for="routeEntry in routeSuggestionsForMessage(message)"
                      :key="routeEntry.id"
                      class="rounded-full border border-default bg-default px-3 py-2 text-[12px] font-medium text-highlighted transition hover:bg-muted"
                      type="button"
                      @click="goToRoute(routeEntry)"
                    >
                      {{ routeEntry.label }}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="shrink-0 border-t border-default bg-gradient-to-t from-muted via-muted/95 to-transparent px-4 pb-4 pt-3 sm:px-5">
            <Transition
              enter-active-class="transition duration-200 ease-out"
              enter-from-class="translate-y-2 opacity-0"
              enter-to-class="translate-y-0 opacity-100"
              leave-active-class="transition duration-150 ease-in"
              leave-from-class="translate-y-0 opacity-100"
              leave-to-class="translate-y-2 opacity-0"
            >
              <div
                v-if="!hasUserMessages"
                class="mb-3 grid gap-2 sm:grid-cols-2"
              >
                <button
                  v-for="prompt in visiblePromptPresets"
                  :key="prompt.id"
                  class="rounded-[1.3rem] border border-default bg-elevated p-2 text-left transition hover:bg-default"
                  type="button"
                  @click="submitPrompt(prompt.prompt)"
                >
                  <p class="text-base font-semibold tracking-tight text-highlighted">
                    {{ prompt.title }}
                  </p>
                  <p class="mt-1 text-xs leading-5 text-muted">
                    {{ prompt.subtitle }}
                  </p>
                </button>
              </div>
            </Transition>

            <div class="relative flex items-end gap-2.5">
              <div class="relative flex min-w-0 flex-1 items-end rounded-[1.45rem] border border-default bg-elevated px-3 py-2 shadow-sm">
                <UTextarea
                  v-model="draftMessage"
                  autoresize
                  :maxrows="5"
                  class="w-full flex-1"
                  placeholder="Ask about onboarding, pricing, or where to go next..."
                  :ui="{
                    root: 'w-full flex-1',
                    base: 'min-h-[2rem] px-0 py-0.5 text-[13px] leading-5 placeholder:text-dimmed'
                  }"
                  variant="none"
                  @keydown.enter.exact.prevent="sendMessage()"
                />

                <UButton
                  aria-label="Send message to AI customer service"
                  class="ml-2 size-11 shrink-0 justify-center rounded-full p-0"
                  color="primary"
                  icon="i-lucide-arrow-up"
                  square
                  variant="solid"
                  @click="sendMessage()"
                />
              </div>
            </div>

            <p class="mt-2 text-[11px] leading-5 text-muted">
              Current page: {{ route.path }}. I can route you to pricing, order, sign in, or sign up directly.
            </p>
          </div>
        </div>
      </div>
    </Transition>

    <div class="pointer-events-none absolute bottom-4 right-4 sm:bottom-5 sm:right-5">
      <UButton
        :aria-label="isOpen ? 'Close AI customer service chat' : 'Open AI customer service chat'"
        class="pointer-events-auto rounded-full border border-default bg-default/92 px-4 py-3 shadow-[0_16px_50px_rgba(0,0,0,0.18)] backdrop-blur-xl"
        color="neutral"
        :icon="isOpen ? 'i-lucide-x' : 'i-lucide-bot-message-square'"
        size="lg"
        :trailing="!isOpen"
        variant="ghost"
        @click="toggleOpen"
      >
        {{ isOpen ? 'Close assistant' : 'AI customer service' }}
      </UButton>
    </div>
  </div>
</template>
