<script setup lang="ts">
definePageMeta({ layout: 'v1-admin' })
import { computed, ref } from 'vue'
import { useApiFetch } from '~/composables/useApiFetch'

const { apiFetch } = useApiFetch()
const route = useRoute()
const ws = useStaffWorkspace()
await ws.load()
const {
  servers,
  invoices,
  getOrderById,
  getCustomerById,
  getServerById,
  getInvoiceById,
  formatCurrency,
} = ws
const { launchChatRequest } = useStaffWorkspaceChatLauncher()

const orderId = String(route.params.id)
const order = computed(() => getOrderById(orderId))

if (!order.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Order not found'
  })
}

const customer = computed(() =>
  order.value?.customer_id ? getCustomerById(String(order.value.customer_id)) : null
)
const customerLabel = computed(() =>
  customer.value?.name || customer.value?.email || (order.value?.customer_id ? String(order.value.customer_id) : '—')
)

const linkedServer = computed(() =>
  order.value?.server_id ? getServerById(String(order.value.server_id)) : null
)
const linkedInvoice = computed(() =>
  order.value?.invoice_id ? getInvoiceById(String(order.value.invoice_id)) : null
)

// Cross-reference: every server + invoice that shares the customer FK.
const customerServers = computed(() => {
  const cid = order.value?.customer_id
  if (!cid) return []
  return servers.value.filter(s => String(s.customer_id) === String(cid))
})
const customerInvoices = computed(() => {
  const cid = order.value?.customer_id
  if (!cid) return []
  return invoices.value.filter(i => String((i as { customer_id?: unknown }).customer_id) === String(cid))
})

const reviewState = ref<'approved' | 'held' | 'rejected' | ''>('')
const actionPending = ref(false)
const actionError = ref('')

async function reviewOrder(state: 'approved' | 'held' | 'rejected') {
  if (state === 'held') {
    reviewState.value = state
    return
  }
  const path = state === 'approved'
    ? `/api/admin/orders/${orderId}/confirm`
    : `/api/admin/orders/${orderId}/cancel`
  actionPending.value = true
  actionError.value = ''
  try {
    await apiFetch(path, { method: 'POST' })
    reviewState.value = state
    await ws.load()
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn(`[admin/orders/${orderId}] ${path} failed:`, err)
    actionError.value = (err as { data?: { detail?: string } })?.data?.detail
      ?? (err as Error)?.message
      ?? 'Action failed'
  } finally {
    actionPending.value = false
  }
}

function draftUpdate() {
  launchChatRequest({
    prompt: `Draft an internal brief for order ${order.value?.id}, including approvals, blockers, itemized cost, and the most important next owner.`,
    personaId: 'ops',
    outputModeId: 'internal'
  })
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
      <div>
        <p class="text-xs uppercase tracking-[0.2em] text-muted">
          Internal order detail
        </p>
        <h1 class="mt-2 text-3xl font-semibold text-highlighted">
          {{ order?.id }}
        </h1>
        <p class="mt-3 text-sm leading-7 text-muted">
          Plan {{ order?.plan_id }} · {{ order?.status }}
        </p>
        <!-- TODO Phase 2.x: wire order.summary when backend ships it -->
      </div>

      <div class="flex flex-wrap gap-2">
        <UButton
          color="success"
          icon="i-lucide-badge-check"
          label="Approve"
          :loading="actionPending"
          :disabled="actionPending || order?.status !== 'pending'"
          @click="reviewOrder('approved')"
        />
        <UButton
          color="warning"
          icon="i-lucide-pause-circle"
          label="Hold (local)"
          variant="soft"
          @click="reviewOrder('held')"
        />
        <UButton
          color="error"
          icon="i-lucide-circle-x"
          label="Cancel"
          :loading="actionPending"
          :disabled="actionPending || order?.status === 'cancelled'"
          variant="soft"
          @click="reviewOrder('rejected')"
        />
        <UButton
          color="neutral"
          icon="i-lucide-sparkles"
          label="AI brief"
          variant="ghost"
          @click="draftUpdate"
        />
      </div>
    </div>

    <p
      v-if="actionError"
      class="text-sm text-error"
    >
      {{ actionError }}
    </p>

    <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <p class="text-xs uppercase tracking-[0.2em] text-muted">
          Customer
        </p>
        <p class="mt-2 text-lg font-semibold text-highlighted">
          {{ customerLabel }}
        </p>
        <p class="mt-2 text-sm text-muted">
          {{ customer?.email ?? '' }}
        </p>
        <!-- TODO Phase 2.x: wire order.owner when backend ships it -->
      </UCard>
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <p class="text-xs uppercase tracking-[0.2em] text-muted">
          Status
        </p>
        <p class="mt-2 text-lg font-semibold text-highlighted">
          {{ reviewState || order?.status }}
        </p>
        <!-- TODO Phase 2.x: wire order.review_state / internal_priority when backend ships them -->
      </UCard>
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <p class="text-xs uppercase tracking-[0.2em] text-muted">
          Submitted
        </p>
        <p class="mt-2 text-lg font-semibold text-highlighted">
          {{ order?.created_at ? new Date(String(order.created_at)).toLocaleString() : '—' }}
        </p>
        <!-- TODO Phase 2.x: wire order.install_window when backend ships it -->
      </UCard>
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <p class="text-xs uppercase tracking-[0.2em] text-muted">
          Invoice total
        </p>
        <p class="mt-2 text-lg font-semibold text-highlighted">
          {{ linkedInvoice ? formatCurrency(((linkedInvoice as { amount_cents?: number }).amount_cents) ?? 0) : '—' }}
        </p>
        <!-- TODO Phase 2.x: wire order.items[] line totals when backend ships them -->
      </UCard>
    </div>

    <div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_0.9fr]">
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <template #header>
          <p class="text-lg font-semibold text-highlighted">
            Linked records
          </p>
        </template>

        <div class="space-y-4">
          <div class="rounded-[1.35rem] border border-default bg-default/85 p-4">
            <p class="text-xs uppercase tracking-[0.18em] text-muted">
              Server
            </p>
            <p
              v-if="linkedServer"
              class="mt-2 text-sm font-semibold text-highlighted"
            >
              {{ linkedServer.id }} · {{ linkedServer.make_model }}
            </p>
            <p
              v-else
              class="mt-2 text-sm text-muted"
            >
              No server linked.
            </p>
          </div>

          <div class="rounded-[1.35rem] border border-default bg-default/85 p-4">
            <p class="text-xs uppercase tracking-[0.18em] text-muted">
              Invoice
            </p>
            <p
              v-if="linkedInvoice"
              class="mt-2 text-sm font-semibold text-highlighted"
            >
              {{ linkedInvoice.id }} ·
              {{ formatCurrency(((linkedInvoice as { amount_cents?: number }).amount_cents) ?? 0) }}
            </p>
            <p
              v-else
              class="mt-2 text-sm text-muted"
            >
              No invoice yet.
            </p>
          </div>
          <!-- TODO Phase 2.x: wire order.items[] / order.approvals[] when backend ships them -->
        </div>
      </UCard>

      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <template #header>
          <p class="text-lg font-semibold text-highlighted">
            Customer footprint
          </p>
        </template>

        <div class="space-y-3 text-sm text-muted">
          <p>{{ customerServers.length }} server{{ customerServers.length === 1 ? '' : 's' }} on file</p>
          <p>{{ customerInvoices.length }} invoice{{ customerInvoices.length === 1 ? '' : 's' }} on file</p>
        </div>

        <div class="mt-5 space-y-2">
          <UButton
            v-if="order?.customer_id"
            block
            :to="versionPath(`/admin/customers/${order.customer_id}`)"
            color="neutral"
            icon="i-lucide-building-2"
            label="Open customer"
            variant="soft"
          />
          <UButton
            v-if="linkedServer"
            block
            :to="versionPath(`/admin/services/${linkedServer.id}`)"
            color="neutral"
            icon="i-lucide-server"
            label="Open server"
            variant="soft"
          />
          <!-- TODO Phase 2.x: wire order.next_action sidebar when backend ships it -->
        </div>
      </UCard>
    </div>
  </div>
</template>
