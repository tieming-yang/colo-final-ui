<script setup lang="ts">
definePageMeta({ layout: 'v1-admin' })
import { computed, ref } from 'vue'

const ws = useStaffWorkspace()
await ws.load()
const { ips, getCustomerById, getServerById } = ws
const { launchChatRequest } = useStaffWorkspaceChatLauncher()

type IpRecord = (typeof ips.value)[number]

const statusFilter = ref<string>('all')

const statusOptions = computed(() => {
  const statuses = new Set<string>()
  for (const ip of ips.value) {
    const s = (ip as { status?: unknown }).status
    if (typeof s === 'string') statuses.add(s)
  }
  return ['all', ...statuses]
})

const filteredIps = computed<IpRecord[]>(() => {
  if (statusFilter.value === 'all') return ips.value
  return ips.value.filter(
    ip => String((ip as { status?: unknown }).status ?? '') === statusFilter.value,
  )
})

function customerLabel(customerId: unknown): string {
  if (!customerId) return '—'
  const c = getCustomerById(String(customerId))
  return c?.name || c?.email || String(customerId).slice(0, 8)
}

function serverLabel(serverId: unknown): string {
  if (!serverId) return ''
  const s = getServerById(String(serverId))
  return s?.make_model || String(serverId).slice(0, 8)
}

function auditAllocation(allocationId: string) {
  launchChatRequest({
    prompt: `Review IP allocation ${allocationId}, including customer assignment, service linkage, utilization, and any cleanup risk.`,
    personaId: 'platform',
    outputModeId: 'internal'
  })
}
</script>

<template>
  <div class="space-y-4">
    <UCard class="border border-default bg-elevated/80 shadow-sm">
      <div class="flex items-center justify-between gap-3">
        <div>
          <p class="text-lg font-semibold text-highlighted">
            IP allocations
          </p>
          <p class="mt-1 text-sm text-muted">
            {{ ips.length }} address{{ ips.length === 1 ? '' : 'es' }} in pool
          </p>
        </div>

        <select
          v-model="statusFilter"
          class="h-11 appearance-none rounded-2xl border border-default bg-default/90 px-4 text-sm text-default outline-none transition focus:border-primary/40"
        >
          <option
            v-for="status in statusOptions"
            :key="status"
            :value="status"
          >
            {{ status === 'all' ? 'All statuses' : status }}
          </option>
        </select>
      </div>
    </UCard>

    <UCard
      v-for="allocation in filteredIps"
      :key="String(allocation.id)"
      class="border border-default bg-elevated/80 shadow-sm"
    >
      <div class="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div class="min-w-0">
          <p class="text-xs uppercase tracking-[0.2em] text-muted">
            {{ (allocation as { status?: unknown }).status ?? '—' }}
          </p>
          <h1 class="mt-2 text-xl font-semibold text-highlighted">
            {{ (allocation as { ip_address?: unknown }).ip_address ?? '—' }}
          </h1>
          <p class="mt-2 text-sm leading-6 text-muted">
            {{ customerLabel((allocation as { assigned_to_customer_id?: unknown }).assigned_to_customer_id) }}
            <span v-if="(allocation as { assigned_to_server_id?: unknown }).assigned_to_server_id">
              · {{ serverLabel((allocation as { assigned_to_server_id?: unknown }).assigned_to_server_id) }}
            </span>
          </p>
          <p
            v-if="(allocation as { subnet?: unknown }).subnet || (allocation as { gateway?: unknown }).gateway || (allocation as { vlan?: unknown }).vlan != null"
            class="mt-2 text-sm text-muted"
          >
            <span v-if="(allocation as { subnet?: unknown }).subnet">subnet {{ (allocation as { subnet?: unknown }).subnet }}</span>
            <span v-if="(allocation as { gateway?: unknown }).gateway"> · gw {{ (allocation as { gateway?: unknown }).gateway }}</span>
            <span v-if="(allocation as { vlan?: unknown }).vlan != null"> · vlan {{ (allocation as { vlan?: unknown }).vlan }}</span>
          </p>
        </div>

        <div class="flex flex-wrap gap-2">
          <UButton
            v-if="(allocation as { assigned_to_server_id?: unknown }).assigned_to_server_id"
            :to="versionPath(`/admin/services/${(allocation as { assigned_to_server_id?: unknown }).assigned_to_server_id}`)"
            color="neutral"
            icon="i-lucide-server"
            label="Open service"
            variant="soft"
          />
          <UButton
            color="neutral"
            icon="i-lucide-scan-search"
            label="Audit allocation"
            variant="ghost"
            @click="auditAllocation(String(allocation.id))"
          />
        </div>
      </div>
      <!-- TODO Phase 2.x: family/cidr/utilization/protectionLevel/lastChange — backend stores per-row IPs in ip_pool, not CIDR blocks; utilization is exposed at /api/admin/infrastructure/ips/utilization (per-DC), not per-row. -->
    </UCard>

    <p
      v-if="filteredIps.length === 0"
      class="text-sm text-muted"
    >
      No IPs match the current filter.
    </p>
  </div>
</template>
