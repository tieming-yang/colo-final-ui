<script setup lang="ts">
definePageMeta({ layout: 'v1-settings' })
import { computed } from 'vue'

const ws = useSettingsWorkspace()
await ws.load()
const { systemKeys, smsSends, emailSends, stripeEvents } = ws

// Buckets we surface as integrations. Each entry maps a category prefix
// (matched against the systemKeys.category column) to a display label.
const INTEGRATION_BUCKETS: { id: string; label: string; categories: string[] }[] = [
  { id: 'stripe',   label: 'Stripe',   categories: ['stripe', 'api_keys.stripe'] },
  { id: 'twilio',   label: 'Twilio',   categories: ['twilio', 'api_keys.twilio'] },
  { id: 'gmail',    label: 'Gmail',    categories: ['gmail', 'api_keys.gmail'] },
  { id: 'easypost', label: 'EasyPost', categories: ['easypost', 'api_keys.easypost'] },
  { id: 'sentry',   label: 'Sentry',   categories: ['sentry', 'api_keys.sentry'] },
  { id: 'plaid',    label: 'Plaid',    categories: ['plaid', 'api_keys.plaid'] },
  { id: 'anthropic', label: 'Anthropic', categories: ['anthropic', 'api_keys.anthropic'] },
]

interface IntegrationRow {
  id:         string
  label:      string
  keyCount:   number
  configured: boolean
  latest:     string | null
}

const integrations = computed<IntegrationRow[]>(() => {
  return INTEGRATION_BUCKETS.map((bucket) => {
    const matching = systemKeys.value.filter((k) => {
      const cat = String(k.category ?? '')
      return bucket.categories.some(prefix => cat === prefix || cat.startsWith(`${prefix}.`))
    })
    let latest: string | null = null
    for (const k of matching) {
      const u = (k.updated_at as string | null | undefined) ?? null
      if (u && (!latest || u > latest)) latest = u
    }
    return {
      id:         bucket.id,
      label:      bucket.label,
      keyCount:   matching.length,
      configured: matching.length > 0,
      latest,
    }
  })
})

const recentSms = computed(() => smsSends.value.slice(0, 5))
const recentEmails = computed(() => emailSends.value.slice(0, 5))
const recentStripe = computed(() => stripeEvents.value.slice(0, 5))
</script>

<template>
  <div class="space-y-6">
    <UCard
      v-for="integration in integrations"
      :key="integration.id"
      class="border border-default bg-elevated/80 shadow-sm"
    >
      <div class="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div class="min-w-0">
          <p class="text-xs uppercase tracking-[0.2em] text-muted">
            Integration
          </p>
          <h1 class="mt-2 text-xl font-semibold text-highlighted">
            {{ integration.label }}
          </h1>
          <p class="mt-2 text-sm leading-6 text-muted">
            {{ integration.keyCount }} system key{{ integration.keyCount === 1 ? '' : 's' }} stored.
          </p>
          <p class="mt-2 text-xs uppercase tracking-[0.18em] text-dimmed">
            <template v-if="integration.latest">
              Last updated {{ integration.latest }}
            </template>
            <template v-else>
              Never updated
            </template>
          </p>
          <!-- TODO Phase 2.x: live health probe per integration when backend ships
               /api/admin/integrations/probe -->
        </div>

        <div class="flex flex-wrap gap-2">
          <UBadge
            :color="integration.configured ? 'success' : 'neutral'"
            variant="soft"
          >
            {{ integration.configured ? 'Configured' : 'Not configured' }}
          </UBadge>
        </div>
      </div>
    </UCard>

    <div class="grid gap-4 lg:grid-cols-3">
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <template #header>
          <p class="text-sm font-semibold text-highlighted">
            Recent Stripe events
          </p>
        </template>
        <ul v-if="recentStripe.length" class="space-y-2 text-xs">
          <li
            v-for="evt in recentStripe"
            :key="String(evt.id)"
            class="flex flex-col gap-1 border-t border-default/60 pt-2 first:border-0 first:pt-0"
          >
            <span class="font-mono text-muted">{{ evt.type ?? '—' }}</span>
            <span class="text-dimmed">
              {{ evt.status ?? '' }}
              <template v-if="evt.created_at"> · {{ evt.created_at }}</template>
            </span>
          </li>
        </ul>
        <p v-else class="text-xs text-muted">
          No recent events.
        </p>
      </UCard>

      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <template #header>
          <p class="text-sm font-semibold text-highlighted">
            Recent SMS sends
          </p>
        </template>
        <ul v-if="recentSms.length" class="space-y-2 text-xs">
          <li
            v-for="sms in recentSms"
            :key="String(sms.id ?? `${sms.to}-${sms.status}`)"
            class="flex flex-col gap-1 border-t border-default/60 pt-2 first:border-0 first:pt-0"
          >
            <span class="font-mono text-muted">{{ sms.to ?? '—' }}</span>
            <span class="break-words text-dimmed">{{ sms.body ?? '' }}</span>
            <span class="text-dimmed">{{ sms.status ?? '' }}</span>
          </li>
        </ul>
        <p v-else class="text-xs text-muted">
          No recent sends.
        </p>
      </UCard>

      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <template #header>
          <p class="text-sm font-semibold text-highlighted">
            Recent email sends
          </p>
        </template>
        <ul v-if="recentEmails.length" class="space-y-2 text-xs">
          <li
            v-for="em in recentEmails"
            :key="String(em.id ?? `${em.to}-${em.subject}`)"
            class="flex flex-col gap-1 border-t border-default/60 pt-2 first:border-0 first:pt-0"
          >
            <span class="font-mono text-muted">{{ em.to ?? '—' }}</span>
            <span class="break-words text-dimmed">{{ em.subject ?? '' }}</span>
            <span class="text-dimmed">{{ em.status ?? '' }}</span>
          </li>
        </ul>
        <p v-else class="text-xs text-muted">
          No recent sends.
        </p>
      </UCard>
    </div>
  </div>
</template>
