<script setup lang="ts">
definePageMeta({ layout: 'v1-admin' })

const ws = useStaffWorkspace()
await ws.load()
const { servers, getCustomerById } = ws
const { launchChatRequest } = useStaffWorkspaceChatLauncher()

function customerLabel(customerId: unknown): string {
  if (!customerId) return '—'
  const c = getCustomerById(String(customerId))
  return c?.name || c?.email || String(customerId)
}

function inspectService(serverId: string) {
  launchChatRequest({
    prompt: `Summarize server ${serverId}, including rack footprint, network allocation, open tickets, and the next planned change.`,
    personaId: 'platform',
    outputModeId: 'internal'
  })
}
</script>

<template>
  <div class="grid gap-4 xl:grid-cols-2">
    <UCard
      v-for="server in servers"
      :key="server.id"
      class="border border-default bg-elevated/80 shadow-sm"
    >
      <div class="space-y-4">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-xs uppercase tracking-[0.2em] text-muted">
              {{ customerLabel(server.customer_id) }}
            </p>
            <h1 class="mt-2 text-xl font-semibold text-highlighted">
              {{ server.make_model }}
            </h1>
            <p class="mt-2 text-sm text-muted">
              {{ server.id }}
            </p>
            <!-- TODO Phase 2.x: wire server.location / rack when backend ships them -->
          </div>

          <UBadge
            color="neutral"
            variant="soft"
          >
            {{ server.status ?? '—' }}
          </UBadge>
        </div>

        <div class="grid gap-3 md:grid-cols-2">
          <div class="rounded-2xl border border-default bg-default/85 p-4">
            <p class="text-xs uppercase tracking-[0.2em] text-muted">
              Provisioned
            </p>
            <p class="mt-2 text-sm font-semibold text-highlighted">
              {{ server.created_at ? new Date(String(server.created_at)).toLocaleDateString() : '—' }}
            </p>
          </div>
          <!-- TODO Phase 2.x: wire server.monthly_recurring_cents / bandwidth / utilization when backend ships them -->
        </div>

        <!-- TODO Phase 2.x: wire server.next_internal_action when backend ships it -->

        <div class="flex flex-wrap gap-2">
          <UButton
            :to="versionPath(`/admin/services/${server.id}`)"
            color="primary"
            icon="i-lucide-arrow-up-right"
            label="Open detail"
          />
          <UButton
            color="neutral"
            icon="i-lucide-sparkles"
            label="Internal brief"
            variant="soft"
            @click="inspectService(server.id)"
          />
          <!-- TODO Phase 2.x: wire rack link when /api/admin/servers ships rack_id -->
        </div>
      </div>
    </UCard>

    <p
      v-if="servers.length === 0"
      class="rounded-2xl border border-default bg-default/85 p-8 text-center text-sm text-muted"
    >
      No servers loaded yet.
    </p>
  </div>
</template>
