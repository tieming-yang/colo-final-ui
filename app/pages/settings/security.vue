<script setup lang="ts">
definePageMeta({ layout: 'v1-settings' })
import { computed } from 'vue'

const ws = useSettingsWorkspace()
await ws.load()
const { systemKeys, health, stripeEvents, failedModuleCount, isSensitiveCategory } = ws

const dbOk = computed(() => Boolean(health.value?.db_ok))

// "Sensitive" system keys = anything in api_keys.* (client secrets, vendor tokens, etc.)
const sensitiveKeys = computed(() =>
  systemKeys.value.filter(k => isSensitiveCategory(k.category)),
)

const recentStripeEvents = computed(() => stripeEvents.value.slice(0, 10))
</script>

<template>
  <div class="space-y-6">
    <UCard
      class="border bg-elevated/80 shadow-sm"
      :class="dbOk && failedModuleCount === 0 ? 'border-success/40' : 'border-error/40'"
    >
      <template #header>
        <div>
          <p class="text-lg font-semibold text-highlighted">
            Platform health
          </p>
          <p class="mt-1 text-sm text-muted">
            Database connectivity + module registry status.
          </p>
        </div>
      </template>

      <div class="flex flex-wrap gap-3">
        <UBadge :color="dbOk ? 'success' : 'error'" variant="soft">
          DB · {{ dbOk ? 'ok' : 'down' }}
        </UBadge>
        <UBadge :color="failedModuleCount > 0 ? 'error' : 'success'" variant="soft">
          {{ failedModuleCount }} failed module{{ failedModuleCount === 1 ? '' : 's' }}
        </UBadge>
      </div>
    </UCard>

    <UCard class="border border-default bg-elevated/80 shadow-sm">
      <template #header>
        <div>
          <p class="text-lg font-semibold text-highlighted">
            Sensitive credentials
          </p>
          <p class="mt-1 text-sm text-muted">
            System keys under <code class="font-mono text-xs">api_keys.*</code> — vendor tokens, client secrets, etc.
          </p>
        </div>
      </template>

      <div class="flex flex-wrap items-center gap-3">
        <UBadge color="neutral" variant="soft">
          {{ sensitiveKeys.length }} key{{ sensitiveKeys.length === 1 ? '' : 's' }}
        </UBadge>
        <UButton
          color="neutral"
          icon="i-lucide-arrow-up-right"
          label="Manage in API keys"
          size="sm"
          :to="versionPath('/settings/api-keys')"
          trailing
          variant="ghost"
        />
      </div>
    </UCard>

    <UCard class="border border-default bg-elevated/80 shadow-sm">
      <template #header>
        <div>
          <p class="text-lg font-semibold text-highlighted">
            Recent Stripe webhook events
          </p>
          <p class="mt-1 text-sm text-muted">
            Latest 10 payment-platform events (security-relevant payment activity).
          </p>
        </div>
      </template>

      <div class="space-y-2">
        <div
          v-for="evt in recentStripeEvents"
          :key="String(evt.id)"
          class="flex flex-col gap-1 border-b border-default/40 py-2 last:border-0"
        >
          <span class="font-mono text-xs text-highlighted">
            {{ evt.type ?? '—' }}
          </span>
          <span class="text-xs text-muted">
            {{ evt.status ?? '' }}
            <template v-if="evt.created_at"> · {{ evt.created_at }}</template>
          </span>
        </div>
        <p v-if="!recentStripeEvents.length" class="text-sm text-muted">
          No recent Stripe events.
        </p>
      </div>
    </UCard>

    <!-- TODO Phase 2.x: unified audit log + session list + MFA enforcement
         (no backend endpoints exist yet; add /api/admin/audit + /api/admin/sessions + MFA settings) -->
  </div>
</template>
