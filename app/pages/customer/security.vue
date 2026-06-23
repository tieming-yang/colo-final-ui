<script setup lang="ts">
definePageMeta({ layout: 'v1-customer' })

const ws = useCustomerWorkspace()
await ws.load()
const { audit } = ws
</script>

<template>
  <div class="space-y-6">
    <UAlert
      color="neutral"
      icon="i-lucide-shield-check"
      variant="subtle"
      title="Security activity log"
      description="A unified timeline of admin actions, consent changes, and stop events on your servers — sourced from /api/customer/audit/me."
    />

    <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <UCard>
        <p class="text-xs uppercase tracking-[0.2em] text-muted">
          Audit events
        </p>
        <p class="mt-2 text-xl font-semibold text-highlighted">
          {{ audit.length }}
        </p>
      </UCard>
      <!-- TODO Phase 2.x: wire MFA enforcement + API-key status when /api/me/security ships -->
      <!-- TODO Phase 2.x: surface session list when /api/me/sessions ships -->
    </div>

    <UCard>
      <template #header>
        <p class="text-lg font-semibold text-highlighted">
          Activity log
        </p>
      </template>

      <p
        v-if="!audit.length"
        class="text-sm text-muted"
      >
        No activity recorded yet.
      </p>

      <div
        v-else
        class="space-y-3"
      >
        <div
          v-for="event in audit"
          :key="event.row_id"
          class="rounded-2xl border border-default bg-muted/35 p-4"
        >
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="min-w-0 flex-1">
              <p class="text-sm font-semibold text-highlighted">
                {{ event.action }}
              </p>
              <p class="mt-1 text-xs text-muted">
                {{ event.actor_descriptor ?? event.actor_type ?? 'system' }}
                <span v-if="event.ts"> · {{ event.ts }}</span>
              </p>
            </div>
            <div class="flex flex-wrap items-start gap-2">
              <UBadge
                color="neutral"
                variant="soft"
              >
                {{ event.source }}
              </UBadge>
              <UBadge
                v-if="event.result"
                :color="event.result === 'success' ? 'primary' : 'warning'"
                variant="subtle"
              >
                {{ event.result }}
              </UBadge>
            </div>
          </div>

          <p
            v-if="event.consent_scope_used"
            class="mt-2 text-xs text-muted"
          >
            Scope: {{ event.consent_scope_used }}
          </p>
        </div>
      </div>
    </UCard>
  </div>
</template>
