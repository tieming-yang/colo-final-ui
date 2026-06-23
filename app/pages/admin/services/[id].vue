<script setup lang="ts">
definePageMeta({ layout: 'v1-admin' })
import { computed, ref } from 'vue'
import { useApiFetch } from '~/composables/useApiFetch'

const { apiFetch } = useApiFetch()
const route = useRoute()
const ws = useStaffWorkspace()
await ws.load()
const { tickets, getServerById, getCustomerById } = ws

const serverId = String(route.params.id)
const server = computed(() => getServerById(serverId))

if (!server.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Server not found'
  })
}

const customer = computed(() =>
  server.value?.customer_id ? getCustomerById(String(server.value.customer_id)) : null
)
const customerLabel = computed(() =>
  customer.value?.name || customer.value?.email || (server.value?.customer_id ? String(server.value.customer_id) : '—')
)

// Tickets in the real workspace carry customer_id, not a server FK; surface
// the customer's tickets as a proxy until /api/admin/tickets ships server_id.
const customerTickets = computed(() => {
  const cid = server.value?.customer_id
  if (!cid) return []
  return tickets.value.filter(t =>
    String((t as { customer_id?: unknown }).customer_id) === String(cid)
  )
})

const newStatus = ref('')
const transitionPending = ref(false)
const transitionError = ref('')

async function transitionStatus() {
  if (!newStatus.value.trim()) return
  transitionPending.value = true
  transitionError.value = ''
  try {
    await apiFetch(`/api/admin/servers/${serverId}/transition`, {
      method: 'POST',
      body: { new_status: newStatus.value.trim() }
    })
    newStatus.value = ''
    await ws.load()
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn(`[admin/services/${serverId}] transition failed:`, err)
    transitionError.value = (err as { data?: { detail?: string } })?.data?.detail
      ?? (err as Error)?.message
      ?? 'Transition failed'
  } finally {
    transitionPending.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <p class="text-xs uppercase tracking-[0.2em] text-muted">
        Internal server detail
      </p>
      <h1 class="mt-2 text-3xl font-semibold text-highlighted">
        {{ server?.make_model }}
      </h1>
      <p class="mt-3 text-sm leading-7 text-muted">
        {{ server?.id }}
      </p>
      <!-- TODO Phase 2.x: wire server.notes when backend ships it -->
    </div>

    <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <p class="text-xs uppercase tracking-[0.2em] text-muted">
          Customer
        </p>
        <p class="mt-2 text-lg font-semibold text-highlighted">
          {{ customerLabel }}
        </p>
      </UCard>
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <p class="text-xs uppercase tracking-[0.2em] text-muted">
          Status
        </p>
        <p class="mt-2 text-lg font-semibold text-highlighted">
          {{ server?.status ?? '—' }}
        </p>
      </UCard>
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <p class="text-xs uppercase tracking-[0.2em] text-muted">
          Provisioned
        </p>
        <p class="mt-2 text-lg font-semibold text-highlighted">
          {{ server?.created_at ? new Date(String(server.created_at)).toLocaleDateString() : '—' }}
        </p>
      </UCard>
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <p class="text-xs uppercase tracking-[0.2em] text-muted">
          Hardware
        </p>
        <p class="mt-2 text-lg font-semibold text-highlighted">
          {{ server?.make_model ?? '—' }}
        </p>
        <!-- TODO Phase 2.x: wire server.bandwidth / health when backend ships them -->
      </UCard>
    </div>

    <div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_0.9fr]">
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <template #header>
          <p class="text-lg font-semibold text-highlighted">
            Status transition
          </p>
        </template>

        <div class="space-y-3">
          <p class="text-sm text-muted">
            POST /api/admin/servers/{{ server?.id }}/transition. Manager
            role required.
          </p>
          <input
            v-model="newStatus"
            class="h-11 w-full rounded-2xl border border-default bg-default/90 px-4 text-sm text-default outline-none transition focus:border-primary/40"
            placeholder="e.g. provisioning, online, retired..."
            type="text"
          >
          <UButton
            color="primary"
            icon="i-lucide-arrow-right"
            label="Transition"
            :loading="transitionPending"
            :disabled="transitionPending || !newStatus.trim()"
            @click="transitionStatus"
          />
          <p
            v-if="transitionError"
            class="text-xs text-error"
          >
            {{ transitionError }}
          </p>
        </div>
        <!-- TODO Phase 2.x: wire server.power / network[] / hardware[] / next_internal_action when backend ships them -->
      </UCard>

      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <template #header>
          <p class="text-lg font-semibold text-highlighted">
            Customer tickets
          </p>
        </template>
        <div class="space-y-3">
          <div
            v-for="ticket in customerTickets"
            :key="ticket.id"
            class="rounded-2xl border border-default bg-default/85 p-4"
          >
            <p class="text-sm font-semibold text-highlighted">
              {{ ticket.subject }}
            </p>
            <p class="mt-2 text-sm leading-6 text-muted">
              Status: {{ ticket.status ?? 'open' }}
            </p>
            <!-- TODO Phase 2.x: wire ticket.aiSummary / ticket.linkedServerId when backend ships them -->
          </div>
          <p
            v-if="customerTickets.length === 0"
            class="text-sm text-muted"
          >
            No tickets for this customer.
          </p>
        </div>
      </UCard>
    </div>
  </div>
</template>
