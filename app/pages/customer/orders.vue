<script setup lang="ts">
definePageMeta({ layout: 'v1-customer' })
import { computed, ref } from 'vue'

// Real backend Order shape per modules/customer/orders/api/orders.py:list_orders.
// Composable types it loosely with [k: string]: unknown — the locally-known fields
// are documented here.
interface OrderServer { id: string; make_model: string | null; status: string }
interface OrderInvoice { id: string; amount_cents: number | null; status: string }
interface RealOrder {
  id:         string
  plan_id?:   string
  status:     string
  created_at?: string | null
  server?:    OrderServer | null
  invoice?:   OrderInvoice | null
}

const ws = useCustomerWorkspace()
await ws.load()
const { orders, formatCurrency } = ws

const expandedOrderIds = ref<string[]>([])
const orderQuery = ref('')
const orderStatusFilter = ref<string>('all')
const orderSort = ref<'newest' | 'oldest' | 'status' | 'amount'>('newest')

const realOrders = computed<RealOrder[]>(() => orders.value as unknown as RealOrder[])

// Status priority for sort (lower = earlier in the list).
// Real backend statuses: pending / paid / fulfilled / cancelled.
const orderStatusOrder: Record<string, number> = {
  pending: 0,
  paid: 1,
  fulfilled: 2,
  cancelled: 3,
}

const orderStatusOptions = computed(() => {
  return ['all', ...new Set(realOrders.value.map(o => o.status))]
})

function orderTotalCents(order: RealOrder): number {
  return order.invoice?.amount_cents ?? 0
}

function parseTimeline(value: string | null | undefined): number {
  if (!value) return 0
  const parsed = Date.parse(value)
  return Number.isNaN(parsed) ? 0 : parsed
}

const filteredOrders = computed(() => {
  const query = orderQuery.value.trim().toLowerCase()

  return [...realOrders.value]
    .filter(order => {
      if (orderStatusFilter.value !== 'all' && order.status !== orderStatusFilter.value) {
        return false
      }

      if (!query) {
        return true
      }

      const haystack = [
        order.id,
        order.status,
        order.plan_id ?? '',
      ].join(' ').toLowerCase()

      return haystack.includes(query)
    })
    .sort((left, right) => {
      if (orderSort.value === 'oldest') {
        return parseTimeline(left.created_at) - parseTimeline(right.created_at)
      }

      if (orderSort.value === 'status') {
        return (orderStatusOrder[left.status] ?? 99) - (orderStatusOrder[right.status] ?? 99)
          || parseTimeline(right.created_at) - parseTimeline(left.created_at)
      }

      if (orderSort.value === 'amount') {
        return orderTotalCents(right) - orderTotalCents(left)
          || parseTimeline(right.created_at) - parseTimeline(left.created_at)
      }

      return parseTimeline(right.created_at) - parseTimeline(left.created_at)
    })
})

const hasActiveOrderControls = computed(() => {
  return Boolean(orderQuery.value.trim())
    || orderStatusFilter.value !== 'all'
    || orderSort.value !== 'newest'
})

function isExpanded(orderId: string) {
  return expandedOrderIds.value.includes(orderId)
}

function toggleOrder(orderId: string) {
  expandedOrderIds.value = isExpanded(orderId)
    ? expandedOrderIds.value.filter(id => id !== orderId)
    : [...expandedOrderIds.value, orderId]
}

function resetOrderControls() {
  orderQuery.value = ''
  orderStatusFilter.value = 'all'
  orderSort.value = 'newest'
}
</script>

<template>
  <div class="space-y-6">
    <UAlert
      color="neutral"
      icon="i-lucide-clipboard-list"
      variant="subtle"
      title="Your orders"
      description="Each order is tied to a server and an invoice. Cancel from here when supported by status."
    />

    <UCard
      class="border border-default bg-elevated/80 shadow-sm"
      :ui="{ body: 'p-4 sm:p-5' }"
    >
      <div class="flex flex-col gap-4">
        <div class="grid gap-3 xl:grid-cols-[minmax(0,1.5fr)_repeat(2,minmax(0,0.75fr))]">
          <label class="relative block">
            <UIcon
              class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-dimmed"
              name="i-lucide-search"
            />
            <input
              v-model="orderQuery"
              class="h-11 w-full rounded-2xl border border-default bg-default/90 pl-10 pr-4 text-sm text-default outline-none transition focus:border-primary/40"
              placeholder="Search order id, plan, or status..."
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
              <option value="status">
                Status
              </option>
              <option value="amount">
                Amount
              </option>
            </select>
            <UIcon
              class="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-dimmed"
              name="i-lucide-arrow-up-down"
            />
          </label>
        </div>

        <div class="flex items-center justify-between gap-3">
          <p class="text-sm text-muted">
            {{ filteredOrders.length }} order{{ filteredOrders.length === 1 ? '' : 's' }}
          </p>

          <UButton
            v-if="hasActiveOrderControls"
            color="neutral"
            label="Reset"
            size="sm"
            variant="ghost"
            @click="resetOrderControls"
          />
        </div>
      </div>
    </UCard>

    <div class="space-y-4">
      <UCard
        v-if="!filteredOrders.length"
        class="border border-dashed border-default bg-elevated/70 shadow-sm"
        :ui="{ body: 'p-6 text-center' }"
      >
        <p class="text-sm font-medium text-highlighted">
          No orders match the current filters.
        </p>
        <p class="mt-2 text-sm text-muted">
          Adjust the search or status filter to widen the list.
        </p>
      </UCard>

      <UCard
        v-for="order in filteredOrders"
        :key="order.id"
        class="overflow-hidden border border-default bg-elevated/80 shadow-sm"
        :ui="{ body: 'p-0' }"
      >
        <button
          class="w-full px-4 py-4 text-left"
          type="button"
          @click="toggleOrder(order.id)"
        >
          <div class="flex items-start justify-between gap-4">
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <UBadge
                  color="neutral"
                  variant="soft"
                >
                  {{ order.id }}
                </UBadge>
                <p class="text-base font-semibold text-highlighted">
                  {{ order.plan_id ?? 'Order' }}
                </p>
              </div>

              <!-- TODO Phase 2.x: render order.summary / install window / requested-by when backend ships them on /api/orders -->

              <div class="mt-2 flex flex-wrap gap-2">
                <UBadge
                  color="neutral"
                  variant="soft"
                >
                  {{ order.status }}
                </UBadge>
                <span
                  v-if="order.created_at"
                  class="text-xs text-muted"
                >
                  Created {{ order.created_at }}
                </span>
              </div>
            </div>

            <UIcon
              class="mt-1 size-5 shrink-0 text-dimmed transition-transform duration-200"
              :class="isExpanded(order.id) ? 'rotate-180' : ''"
              name="i-lucide-chevron-down"
            />
          </div>
        </button>

        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="-translate-y-2 opacity-0"
          enter-to-class="translate-y-0 opacity-100"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="translate-y-0 opacity-100"
          leave-to-class="-translate-y-2 opacity-0"
        >
          <div
            v-if="isExpanded(order.id)"
            class="border-t border-default px-4 pb-4 pt-4"
          >
            <!-- TODO Phase 2.x: wire approvals, customerActions, items[] (cadence/amount), submittedAt, requestedBy
                 once backend extends GET /api/orders with these fields. For now we surface the linked
                 server + invoice that the backend already returns. -->
            <div class="grid gap-4 lg:grid-cols-[minmax(0,1.05fr)_0.95fr]">
              <div class="space-y-4">
                <div class="grid gap-3 sm:grid-cols-2">
                  <div class="rounded-2xl border border-default bg-default/90 p-3.5">
                    <p class="text-xs uppercase tracking-[0.2em] text-muted">
                      Created
                    </p>
                    <p class="mt-2 text-sm font-semibold text-highlighted">
                      {{ order.created_at ?? '—' }}
                    </p>
                  </div>
                  <div class="rounded-2xl border border-default bg-default/90 p-3.5">
                    <p class="text-xs uppercase tracking-[0.2em] text-muted">
                      Plan
                    </p>
                    <p class="mt-2 text-sm font-semibold text-highlighted">
                      {{ order.plan_id ?? '—' }}
                    </p>
                  </div>
                </div>

                <div
                  v-if="order.invoice"
                  class="flex items-center justify-between gap-3 rounded-2xl border border-default bg-default/90 p-3.5"
                >
                  <div>
                    <p class="text-sm font-semibold text-highlighted">
                      Invoice
                    </p>
                    <p class="mt-1 text-xs text-muted">
                      {{ order.invoice.id }} · {{ order.invoice.status }}
                    </p>
                  </div>
                  <p class="text-sm font-semibold text-highlighted">
                    {{ formatCurrency(orderTotalCents(order)) }}
                  </p>
                </div>
              </div>

              <div class="space-y-4">
                <div
                  v-if="order.server"
                  class="rounded-2xl border border-default bg-default/90 p-3.5"
                >
                  <p class="text-sm font-semibold text-highlighted">
                    Linked server
                  </p>
                  <div class="mt-3 space-y-1 text-sm">
                    <p class="text-highlighted">
                      {{ order.server.make_model ?? '—' }}
                    </p>
                    <p class="text-xs text-muted">
                      {{ order.server.id }}
                    </p>
                    <UBadge
                      color="neutral"
                      variant="soft"
                    >
                      {{ order.server.status }}
                    </UBadge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Transition>
      </UCard>
    </div>
  </div>
</template>
