<script setup lang="ts">
definePageMeta({ layout: 'v1-admin' })
import { computed, ref } from 'vue'
import { useApiFetch } from '~/composables/useApiFetch'

const { apiFetch } = useApiFetch()
const ws = useStaffWorkspace()
await ws.load()
const { orders, customers, getCustomerById, formatCurrency, pendingOrderCount } = ws
const { launchChatRequest } = useStaffWorkspaceChatLauncher()

type OrderRecord = (typeof orders.value)[number]

const expandedOrderIds = ref<string[]>([])
const orderQuery = ref('')
const orderStatusFilter = ref<string>('all')
const orderSort = ref<'newest' | 'oldest'>('newest')
// Local action feedback only — backend confirm/cancel mutate the workspace via reload.
const orderStates = ref<Record<string, 'approved' | 'held' | 'rejected'>>({})
const orderActionPending = ref<Record<string, boolean>>({})
const orderActionError = ref<Record<string, string>>({})

const orderStatusOptions = computed(() => {
  return ['all', ...new Set(orders.value.map(order => String(order.status)))]
})

function customerLabel(customerId: unknown): string {
  if (!customerId) return '—'
  const c = getCustomerById(String(customerId))
  return c?.name || c?.email || String(customerId)
}

const filteredOrders = computed(() => {
  const query = orderQuery.value.trim().toLowerCase()

  return [...orders.value]
    .filter(order => {
      if (orderStatusFilter.value !== 'all' && String(order.status) !== orderStatusFilter.value) {
        return false
      }

      if (!query) {
        return true
      }

      return [
        order.id,
        order.plan_id,
        customerLabel(order.customer_id)
      ].join(' ').toLowerCase().includes(query)
    })
    .sort((left, right) => {
      const leftAt = left.created_at ? Date.parse(String(left.created_at)) : 0
      const rightAt = right.created_at ? Date.parse(String(right.created_at)) : 0

      if (orderSort.value === 'oldest') {
        return leftAt - rightAt
      }

      return rightAt - leftAt
    })
})

function isExpanded(orderId: string) {
  return expandedOrderIds.value.includes(orderId)
}

function toggleOrder(orderId: string) {
  expandedOrderIds.value = isExpanded(orderId)
    ? expandedOrderIds.value.filter(id => id !== orderId)
    : [...expandedOrderIds.value, orderId]
}

async function reviewOrder(order: OrderRecord, state: 'approved' | 'held' | 'rejected') {
  // 'held' has no backend route — leave it as a local-only marker for the operator.
  if (state === 'held') {
    orderStates.value[order.id] = state
    return
  }
  const path = state === 'approved'
    ? `/api/admin/orders/${order.id}/confirm`
    : `/api/admin/orders/${order.id}/cancel`
  orderActionPending.value[order.id] = true
  orderActionError.value[order.id] = ''
  try {
    await apiFetch(path, { method: 'POST' })
    orderStates.value[order.id] = state
    await ws.load()
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn(`[admin/orders] ${path} failed:`, err)
    orderActionError.value[order.id] = (err as { data?: { detail?: string } })?.data?.detail
      ?? (err as Error)?.message
      ?? 'Action failed'
  } finally {
    orderActionPending.value[order.id] = false
  }
}

function addOrderToAi(order: OrderRecord, outputModeId: 'internal' | 'customer' = 'internal') {
  launchChatRequest({
    prompt: outputModeId === 'customer'
      ? `Draft a customer-facing update for order ${order.id}, including what is blocked, what has already been approved internally, and the next thing we need from the customer.`
      : `Summarize order ${order.id} for the internal queue, including owner, blockers, approvals, and the recommended next step.`,
    personaId: 'ops',
    outputModeId
  })
}

// Surface the workspace size + pending count even before any filters apply.
const totalOrderCount = computed(() => orders.value.length)
// Reference customers so the unused-import lint rule doesn't trip when the
// customers slice is read indirectly via getCustomerById().
void customers
</script>

<template>
  <div class="space-y-6">
    <UCard class="border border-default bg-elevated/80 shadow-sm">
      <div class="grid gap-3 md:grid-cols-3">
        <div class="rounded-2xl border border-default bg-default/85 p-4">
          <p class="text-xs uppercase tracking-[0.2em] text-muted">
            Total orders
          </p>
          <p class="mt-2 text-lg font-semibold text-highlighted">
            {{ totalOrderCount }}
          </p>
        </div>
        <div class="rounded-2xl border border-default bg-default/85 p-4">
          <p class="text-xs uppercase tracking-[0.2em] text-muted">
            Pending
          </p>
          <p class="mt-2 text-lg font-semibold text-highlighted">
            {{ pendingOrderCount }}
          </p>
        </div>
        <!-- TODO Phase 2.x: wire owner / installWindow / priority KPIs when backend ships them -->
      </div>
    </UCard>

    <UCard class="border border-default bg-elevated/80 shadow-sm">
      <div class="grid gap-3 xl:grid-cols-[minmax(0,1.4fr)_repeat(2,minmax(0,0.72fr))]">
        <label class="relative block">
          <UIcon
            class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-dimmed"
            name="i-lucide-search"
          />
          <input
            v-model="orderQuery"
            class="h-11 w-full rounded-2xl border border-default bg-default/90 pl-10 pr-4 text-sm text-default outline-none transition focus:border-primary/40"
            placeholder="Search order id, plan, or customer..."
            type="text"
          >
        </label>

        <label class="relative block">
          <select
            v-model="orderStatusFilter"
            class="h-11 w-full appearance-none rounded-2xl border border-default bg-default/90 px-4 pr-10 text-sm text-default outline-none transition focus:border-primary/40"
          >
            <option
              v-for="status in orderStatusOptions"
              :key="status"
              :value="status"
            >
              {{ status === 'all' ? 'All statuses' : status }}
            </option>
          </select>
          <UIcon
            class="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-dimmed"
            name="i-lucide-chevron-down"
          />
        </label>

        <label class="relative block">
          <select
            v-model="orderSort"
            class="h-11 w-full appearance-none rounded-2xl border border-default bg-default/90 px-4 pr-10 text-sm text-default outline-none transition focus:border-primary/40"
          >
            <option value="newest">
              Newest first
            </option>
            <option value="oldest">
              Oldest first
            </option>
          </select>
          <UIcon
            class="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-dimmed"
            name="i-lucide-arrow-up-down"
          />
        </label>
        <!-- TODO Phase 2.x: wire decision/review-state filter when backend ships order.review_state -->
      </div>
    </UCard>

    <p
      v-if="filteredOrders.length === 0"
      class="rounded-2xl border border-default bg-default/85 p-8 text-center text-sm text-muted"
    >
      No orders match.
    </p>

    <div class="space-y-4">
      <UCard
        v-for="order in filteredOrders"
        :key="order.id"
        class="overflow-hidden border border-default bg-elevated/80 shadow-sm"
        :ui="{ body: 'p-0' }"
      >
        <button
          class="flex w-full items-start justify-between gap-4 px-4 py-4 text-left transition hover:bg-default/30"
          type="button"
          @click="toggleOrder(order.id)"
        >
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <p class="text-sm font-semibold text-highlighted">
                {{ order.id }} · {{ customerLabel(order.customer_id) }}
              </p>
              <UBadge
                color="neutral"
                variant="soft"
              >
                {{ order.status }}
              </UBadge>
              <!-- TODO Phase 2.x: wire order.internal_priority when backend ships it -->
            </div>
            <p class="mt-2 text-sm leading-6 text-muted">
              Plan {{ order.plan_id }}
            </p>
            <p class="mt-2 text-xs uppercase tracking-[0.18em] text-dimmed">
              {{ order.created_at ? new Date(String(order.created_at)).toLocaleString() : '—' }}
            </p>
            <!-- TODO Phase 2.x: wire order.summary / nextAction / owner when backend ships them -->
          </div>

          <UIcon
            class="mt-1 size-5 shrink-0 text-dimmed transition"
            :class="isExpanded(order.id) ? 'rotate-180' : ''"
            name="i-lucide-chevron-down"
          />
        </button>

        <div
          v-if="isExpanded(order.id)"
          class="border-t border-default px-4 py-4"
        >
          <div class="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_0.9fr]">
            <div class="space-y-4">
              <div class="rounded-2xl border border-default bg-default/85 p-4">
                <p class="text-xs uppercase tracking-[0.18em] text-muted">
                  Linked records
                </p>
                <p class="mt-2 text-sm leading-6 text-muted">
                  Server: {{ order.server_id ?? '—' }}<br>
                  Invoice: {{ order.invoice_id ?? '—' }}
                </p>
                <!-- TODO Phase 2.x: wire order.items[] / order_value_cents when backend ships line items -->
              </div>
            </div>

            <div class="space-y-2">
              <UButton
                block
                :to="versionPath(`/admin/orders/${order.id}`)"
                color="neutral"
                icon="i-lucide-arrow-up-right"
                label="Open detail"
                variant="soft"
              />
              <UButton
                block
                color="success"
                icon="i-lucide-badge-check"
                label="Approve"
                :loading="orderActionPending[order.id]"
                :disabled="orderActionPending[order.id] || order.status !== 'pending'"
                variant="soft"
                @click="reviewOrder(order, 'approved')"
              />
              <UButton
                block
                color="warning"
                icon="i-lucide-pause-circle"
                label="Hold (local)"
                variant="soft"
                @click="reviewOrder(order, 'held')"
              />
              <UButton
                block
                color="error"
                icon="i-lucide-circle-x"
                label="Cancel"
                :loading="orderActionPending[order.id]"
                :disabled="orderActionPending[order.id] || order.status === 'cancelled'"
                variant="soft"
                @click="reviewOrder(order, 'rejected')"
              />
              <UButton
                block
                color="neutral"
                icon="i-lucide-sparkles"
                label="Internal brief"
                variant="ghost"
                @click="addOrderToAi(order)"
              />
              <UButton
                block
                color="neutral"
                icon="i-lucide-mail"
                label="Draft customer reply"
                variant="ghost"
                @click="addOrderToAi(order, 'customer')"
              />
            </div>
          </div>

          <p
            v-if="orderStates[order.id]"
            class="mt-4 text-xs uppercase tracking-[0.18em] text-primary"
          >
            Review state · {{ orderStates[order.id] }}
          </p>
          <p
            v-if="orderActionError[order.id]"
            class="mt-2 text-xs text-error"
          >
            {{ orderActionError[order.id] }}
          </p>
        </div>
      </UCard>
    </div>
  </div>
</template>
