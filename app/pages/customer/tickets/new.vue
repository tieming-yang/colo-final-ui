<script setup lang="ts">
definePageMeta({ layout: 'v1-customer' })
import { ref } from 'vue'
import { useApiFetch } from '~/composables/useApiFetch'

const { apiFetch } = useApiFetch()

const ws = useCustomerWorkspace()
await ws.load()
const { activeService, currentOrder } = ws

const subject    = ref('')
const body       = ref('')
const priority   = ref<'low' | 'normal' | 'high'>('normal')
const submitting = ref(false)
const error      = ref<string | null>(null)
const router     = useRouter()

const suggestedTicketTypes = [
  { id: 'install',  label: 'Install follow-through',  detail: 'Use this for staging, shipping, and install-window updates.' },
  { id: 'billing',  label: 'Billing clarification',   detail: 'Use this for invoice questions, one-time charges, or payment timing.' },
  { id: 'security', label: 'Security approval',       detail: 'Use this for recovery access, approval trails, or account-security requests.' },
  { id: 'expert',   label: 'Human expert support',    detail: 'Use this when AI guidance is not enough and you want billable expert ownership.' },
] as const

const priorityOptions = [
  { value: 'low',    label: 'Low'    },
  { value: 'normal', label: 'Normal' },
  { value: 'high',   label: 'High'   },
]

async function submit() {
  if (!subject.value.length || !body.value.length) return
  submitting.value = true
  error.value = null
  try {
    await apiFetch<{ id: string }>('/api/tickets', {
      method: 'POST',
      body: {
        subject:  subject.value,
        body:     body.value,
        priority: priority.value,
      },
    })
    await router.push(versionPath('/customer/tickets'))
  } catch (e: any) {
    error.value = e?.data?.detail ?? e?.message ?? 'Failed to create ticket.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <UAlert
      color="warning"
      icon="i-lucide-headset"
      variant="subtle"
      title="Expert support is billable"
      description="Human expert work starts at $150 per hour and stays attached to the same ticket history as AI summaries and support updates."
    />

    <div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_0.9fr]">
      <UCard>
        <template #header>
          <p class="text-lg font-semibold text-highlighted">
            New ticket
          </p>
        </template>

        <div class="space-y-4">
          <UFormField
            label="Subject"
            required
          >
            <UInput
              v-model="subject"
              class="w-full"
              placeholder="Summary of the issue"
            />
          </UFormField>

          <UFormField label="Priority">
            <USelect
              v-model="priority"
              class="w-full"
              :items="priorityOptions"
              value-attribute="value"
              option-attribute="label"
            />
          </UFormField>

          <UFormField
            label="Description"
            required
          >
            <UTextarea
              v-model="body"
              class="w-full"
              :rows="8"
              placeholder="What happened? Include any error text, IDs, or steps you have already tried."
            />
          </UFormField>

          <UAlert
            v-if="error"
            color="error"
            :description="error"
          />

          <div class="flex items-center justify-end gap-3">
            <UButton
              color="neutral"
              variant="ghost"
              :to="versionPath('/customer/tickets')"
            >
              Cancel
            </UButton>
            <UButton
              color="primary"
              :loading="submitting"
              :disabled="!subject.length || !body.length"
              @click="submit"
            >
              Submit ticket
            </UButton>
          </div>
        </div>
      </UCard>

      <UCard>
        <template #header>
          <p class="text-lg font-semibold text-highlighted">
            Recommended ticket scopes
          </p>
        </template>

        <div class="space-y-3">
          <div
            v-for="item in suggestedTicketTypes"
            :key="item.id"
            class="rounded-2xl border border-default p-4"
          >
            <p class="text-sm font-semibold text-highlighted">
              {{ item.label }}
            </p>
            <p class="mt-2 text-sm leading-6 text-muted">
              {{ item.detail }}
            </p>
          </div>
        </div>
      </UCard>
    </div>

    <UCard
      v-if="activeService || currentOrder"
    >
      <template #header>
        <p class="text-lg font-semibold text-highlighted">
          Suggested context to attach
        </p>
      </template>

      <!-- TODO Phase 2.x: when /api/tickets POST accepts linked_service_id /
           linked_order_id, wire these cards to set ticket-creation context
           on the body. Backend currently accepts subject/body/priority only. -->
      <div class="grid gap-3 md:grid-cols-2">
        <div
          v-if="activeService"
          class="rounded-2xl border border-default bg-muted/35 p-4"
        >
          <p class="text-xs uppercase tracking-[0.2em] text-muted">
            Active service
          </p>
          <p class="mt-2 text-sm font-semibold text-highlighted">
            {{ activeService.id }} · {{ activeService.make_model ?? activeService.status }}
          </p>
        </div>
        <div
          v-if="currentOrder"
          class="rounded-2xl border border-default bg-muted/35 p-4"
        >
          <p class="text-xs uppercase tracking-[0.2em] text-muted">
            Current order
          </p>
          <p class="mt-2 text-sm font-semibold text-highlighted">
            {{ currentOrder.id }} · {{ currentOrder.status }}
          </p>
        </div>
      </div>
    </UCard>

    <!-- TODO Phase 2.x: bring back workspace.chat.promptPresets block once
         backend ships /api/me/chat/prompts (or similar). -->
  </div>
</template>
