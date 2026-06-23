<script setup lang="ts">
definePageMeta({ layout: 'v1-customer' })
import { computed, ref } from 'vue'
import { useApiFetch } from '~/composables/useApiFetch'

const { apiFetch } = useApiFetch()

// Real backend notification-prefs shape per modules/customer/notifications/api/routes.py.
// PUT body accepts only sms_phone, sms_attack_spike, sms_ticket_update, email_enabled.
// sms_server_down and sms_payment_failed are always-on by backend policy and not
// user-editable through this endpoint — surfaced read-only.
interface NotificationPrefs {
  sms_phone:          string | null
  sms_server_down:    boolean
  sms_payment_failed: boolean
  sms_attack_spike:   boolean
  sms_ticket_update:  boolean
  email_enabled:      boolean
  updated_at:         string | null
}

const ws = useCustomerWorkspace()
await ws.load()
const { workspace } = ws

const prefs = computed<NotificationPrefs>(() =>
  (workspace.value.notifications ?? {
    sms_phone:          null,
    sms_server_down:    true,
    sms_payment_failed: true,
    sms_attack_spike:   false,
    sms_ticket_update:  false,
    email_enabled:      true,
    updated_at:         null,
  }) as unknown as NotificationPrefs,
)

// Local mutable state hydrated from the loaded prefs.
const smsPhone        = ref<string>(prefs.value.sms_phone ?? '')
const smsAttackSpike  = ref<boolean>(prefs.value.sms_attack_spike)
const smsTicketUpdate = ref<boolean>(prefs.value.sms_ticket_update)
const emailEnabled    = ref<boolean>(prefs.value.email_enabled)

const saving = ref(false)
const saveError = ref<string | null>(null)
const saveSuccess = ref(false)

async function save() {
  saving.value = true
  saveError.value = null
  saveSuccess.value = false
  try {
    const updated = await apiFetch<NotificationPrefs>('/api/me/notifications', {
      method: 'PUT',
      body: {
        sms_phone:          smsPhone.value.trim() || null,
        sms_attack_spike:   smsAttackSpike.value,
        sms_ticket_update:  smsTicketUpdate.value,
        email_enabled:      emailEnabled.value,
      },
    })
    // Sync local state back from server response.
    smsPhone.value        = updated.sms_phone ?? ''
    smsAttackSpike.value  = updated.sms_attack_spike
    smsTicketUpdate.value = updated.sms_ticket_update
    emailEnabled.value    = updated.email_enabled
    workspace.value.notifications = updated as unknown as Record<string, unknown>
    saveSuccess.value = true
  } catch (err: unknown) {
    saveError.value = (err as { data?: { detail?: string }; message?: string })?.data?.detail
      ?? (err as { message?: string })?.message
      ?? 'Save failed'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <UCard>
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-3">
          <p class="text-lg font-semibold text-highlighted">
            Notification preferences
          </p>
          <p
            v-if="prefs.updated_at"
            class="text-xs text-muted"
          >
            Updated {{ prefs.updated_at }}
          </p>
        </div>
      </template>

      <div class="space-y-4">
        <div class="rounded-2xl border border-default p-4">
          <label
            class="block text-xs uppercase tracking-[0.2em] text-muted"
            for="sms-phone-input"
          >
            SMS phone
          </label>
          <input
            id="sms-phone-input"
            v-model="smsPhone"
            class="mt-2 h-11 w-full rounded-xl border border-default bg-default/90 px-4 text-sm text-default outline-none transition focus:border-primary/40"
            placeholder="+15551234567"
            type="tel"
          >
          <p class="mt-2 text-xs text-muted">
            E.164 format. Leave blank to disable SMS entirely.
          </p>
        </div>

        <div class="grid gap-3 md:grid-cols-2">
          <label class="flex items-start gap-3 rounded-2xl border border-default p-4">
            <input
              v-model="smsAttackSpike"
              class="mt-1"
              type="checkbox"
            >
            <span>
              <span class="block text-sm font-semibold text-highlighted">
                SMS: attack spike
              </span>
              <span class="mt-1 block text-xs text-muted">
                Text when honeypot/firewall flags an unusual surge.
              </span>
            </span>
          </label>

          <label class="flex items-start gap-3 rounded-2xl border border-default p-4">
            <input
              v-model="smsTicketUpdate"
              class="mt-1"
              type="checkbox"
            >
            <span>
              <span class="block text-sm font-semibold text-highlighted">
                SMS: ticket update
              </span>
              <span class="mt-1 block text-xs text-muted">
                Text when an agent or technician replies to your ticket.
              </span>
            </span>
          </label>

          <label class="flex items-start gap-3 rounded-2xl border border-default p-4">
            <input
              v-model="emailEnabled"
              class="mt-1"
              type="checkbox"
            >
            <span>
              <span class="block text-sm font-semibold text-highlighted">
                Email notifications
              </span>
              <span class="mt-1 block text-xs text-muted">
                Receipts, invoices, ticket replies, system advisories.
              </span>
            </span>
          </label>

          <!-- Always-on per backend policy; surfaced read-only so customers know. -->
          <div class="rounded-2xl border border-default bg-muted/35 p-4">
            <p class="text-sm font-semibold text-highlighted">
              Always on
            </p>
            <p class="mt-1 text-xs text-muted">
              Server down and payment failed always send by SMS (when a
              phone is on file) — not user-toggleable.
            </p>
            <div class="mt-2 flex flex-wrap gap-2">
              <UBadge
                :color="prefs.sms_server_down ? 'primary' : 'neutral'"
                variant="subtle"
              >
                Server down: {{ prefs.sms_server_down ? 'on' : 'off' }}
              </UBadge>
              <UBadge
                :color="prefs.sms_payment_failed ? 'primary' : 'neutral'"
                variant="subtle"
              >
                Payment failed: {{ prefs.sms_payment_failed ? 'on' : 'off' }}
              </UBadge>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <UButton
            color="primary"
            icon="i-lucide-save"
            label="Save"
            :loading="saving"
            :disabled="saving"
            size="sm"
            @click="save"
          />
          <span
            v-if="saveSuccess"
            class="text-xs text-primary"
          >
            Saved
          </span>
          <span
            v-if="saveError"
            class="text-xs text-error"
          >
            {{ saveError }}
          </span>
        </div>
      </div>
    </UCard>

    <!-- TODO Phase 2.x: surface "recent sends" timeline once a per-customer notification log
         endpoint ships (e.g. GET /api/me/notifications/recent). -->
  </div>
</template>
