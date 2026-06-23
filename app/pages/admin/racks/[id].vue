<script setup lang="ts">
definePageMeta({ layout: 'v1-admin' })
import { computed, ref } from 'vue'
import { useApiFetch } from '~/composables/useApiFetch'

const { apiFetch } = useApiFetch()

interface RackPlacement {
  server_id: string
  position_u: number
  height_u: number
  watts: number | null
  make_model: string
  customer_id: string
}

const route = useRoute()
const ws = useStaffWorkspace()
await ws.load()
const { getRackById, getCustomerById } = ws
const rackId = String(route.params.id)
const rack = computed(() => getRackById(rackId))

if (!rack.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Rack not found'
  })
}

// Fetch placements for this rack. Backend returns {placements, count}.
// Surface a soft error banner instead of silently rendering an empty list —
// matches the error-state pattern used by orders/services mutating actions.
const placements = ref<RackPlacement[]>([])
const placementsError = ref('')
try {
  const resp = await apiFetch<{ placements: RackPlacement[]; count: number }>(
    `/api/admin/infrastructure/racks/${rackId}/placements`,
  )
  placements.value = resp?.placements ?? []
} catch (err) {
  // eslint-disable-next-line no-console
  console.warn(`[admin/racks/${rackId}] placements fetch failed:`, err)
  placementsError.value = (err as { data?: { detail?: string } })?.data?.detail
    ?? (err as Error)?.message
    ?? 'Failed to load placements'
}

function customerLabel(customerId: string): string {
  const c = getCustomerById(customerId)
  return c?.name || c?.email || customerId
}

const usedU = computed(() =>
  placements.value.reduce((sum, p) => sum + (p.height_u || 0), 0),
)
const consumedWatts = computed(() =>
  placements.value.reduce((sum, p) => sum + (p.watts ?? 0), 0),
)
</script>

<template>
  <div class="space-y-6">
    <div>
      <p class="text-xs uppercase tracking-[0.2em] text-muted">
        Rack detail
      </p>
      <h1 class="mt-2 text-3xl font-semibold text-highlighted">
        {{ rack?.label ?? rack?.id }}
      </h1>
      <p v-if="rack?.notes" class="mt-3 text-sm leading-7 text-muted">
        {{ rack.notes }}
      </p>
    </div>

    <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <p class="text-xs uppercase tracking-[0.2em] text-muted">Status</p>
        <p class="mt-2 text-lg font-semibold text-highlighted">{{ rack?.status ?? '—' }}</p>
      </UCard>
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <p class="text-xs uppercase tracking-[0.2em] text-muted">Capacity</p>
        <p class="mt-2 text-lg font-semibold text-highlighted">
          {{ usedU }} / {{ rack?.total_u ?? '—' }}U
        </p>
      </UCard>
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <p class="text-xs uppercase tracking-[0.2em] text-muted">Power</p>
        <p class="mt-2 text-lg font-semibold text-highlighted">
          {{ consumedWatts }}W / {{ rack?.total_watts != null ? `${rack.total_watts}W` : '—' }}
        </p>
      </UCard>
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <p class="text-xs uppercase tracking-[0.2em] text-muted">Position</p>
        <p class="mt-2 text-lg font-semibold text-highlighted">
          {{ [rack?.row_label, rack?.position].filter(Boolean).join(' · ') || '—' }}
        </p>
      </UCard>
    </div>

    <!-- TODO Phase 2.x: thermalState + nextWindow tiles - backend doesn't ship rack-level thermals or maintenance windows yet -->

    <UCard class="border border-default bg-elevated/80 shadow-sm">
      <template #header>
        <p class="text-lg font-semibold text-highlighted">Placed servers</p>
      </template>
      <div class="space-y-3">
        <p v-if="placementsError" class="text-sm text-error">
          {{ placementsError }}
        </p>
        <p v-else-if="placements.length === 0" class="text-sm text-muted">
          No servers placed in this rack.
        </p>
        <div
          v-for="placement in placements"
          :key="placement.server_id"
          class="rounded-2xl border border-default bg-default/85 p-4"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <p class="text-sm font-semibold text-highlighted">
                {{ placement.make_model }}
              </p>
              <p class="mt-1 text-xs uppercase tracking-[0.18em] text-dimmed">
                U{{ placement.position_u }} · {{ placement.height_u }}U ·
                {{ placement.watts != null ? `${placement.watts}W` : '— W' }}
              </p>
              <p class="mt-2 text-sm leading-6 text-muted">
                {{ customerLabel(placement.customer_id) }}
              </p>
            </div>
            <UButton
              :to="versionPath(`/admin/services/${placement.server_id}`)"
              color="neutral"
              icon="i-lucide-arrow-up-right"
              size="xs"
              variant="ghost"
            />
          </div>
          <!-- TODO Phase 2.x: per-server health + nextInternalAction once backend exposes them -->
        </div>
      </div>
    </UCard>
  </div>
</template>
