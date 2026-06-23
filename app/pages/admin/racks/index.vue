<script setup lang="ts">
definePageMeta({ layout: 'v1-admin' })

const ws = useStaffWorkspace()
await ws.load()
const { racks } = ws
</script>

<template>
  <div class="grid gap-4 xl:grid-cols-2">
    <UCard
      v-if="racks.length === 0"
      class="border border-default bg-elevated/80 shadow-sm xl:col-span-2"
    >
      <p class="text-sm text-muted">
        No racks registered yet.
      </p>
    </UCard>

    <UCard
      v-for="rack in racks"
      :key="String(rack.id)"
      class="border border-default bg-elevated/80 shadow-sm"
    >
      <div class="space-y-4">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-xs uppercase tracking-[0.2em] text-muted">
              Rack inventory
            </p>
            <h1 class="mt-2 text-xl font-semibold text-highlighted">
              {{ rack.label ?? rack.name ?? rack.id }}
            </h1>
            <p class="mt-2 text-sm text-muted">
              <span v-if="rack.row_label || rack.position">
                {{ [rack.row_label, rack.position].filter(Boolean).join(' · ') }}
              </span>
              <span v-else class="text-dimmed">No row/position set</span>
            </p>
            <!-- TODO Phase 2.x: resolve rack.datacenter_id to facility name once datacenters are exposed via composable -->
          </div>

          <UBadge
            color="neutral"
            variant="soft"
          >
            {{ rack.status ?? '—' }}
          </UBadge>
        </div>

        <div class="grid gap-3 md:grid-cols-2">
          <div class="rounded-2xl border border-default bg-default/85 p-4">
            <p class="text-xs uppercase tracking-[0.2em] text-muted">
              Capacity
            </p>
            <p class="mt-2 text-sm font-semibold text-highlighted">
              {{ rack.total_u ?? '—' }}U
            </p>
            <!-- TODO Phase 2.x: show used_u once /racks/{id}/placements is folded into the workspace payload -->
          </div>
          <div class="rounded-2xl border border-default bg-default/85 p-4">
            <p class="text-xs uppercase tracking-[0.2em] text-muted">
              Power budget
            </p>
            <p class="mt-2 text-sm font-semibold text-highlighted">
              {{ rack.total_watts != null ? `${rack.total_watts}W` : '—' }}
            </p>
            <!-- TODO Phase 2.x: live power consumption (rack.power_consumed_watts) when telemetry ships -->
          </div>
        </div>

        <p v-if="rack.notes" class="text-sm leading-6 text-muted">
          {{ rack.notes }}
        </p>

        <UButton
          :to="versionPath(`/admin/racks/${rack.id}`)"
          color="primary"
          icon="i-lucide-arrow-up-right"
          label="Open detail"
        />
      </div>
    </UCard>
  </div>
</template>
