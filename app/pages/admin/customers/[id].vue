<script setup lang="ts">
definePageMeta({ layout: 'v1-admin' })
import { computed } from 'vue'

const route = useRoute()
const ws = useStaffWorkspace()
await ws.load()
const { orders, tickets, invoices, getCustomerById, formatCurrency } = ws
const { launchChatRequest } = useStaffWorkspaceChatLauncher()

const customerId = String(route.params.id)
const customer = computed(() => getCustomerById(customerId))

if (!customer.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Customer not found'
  })
}

// Filter the flat workspace arrays by customer_id (FK present on real records).
const relatedOrders = computed(() => {
  return orders.value.filter(o => String(o.customer_id) === customerId)
})
const relatedTickets = computed(() => {
  return tickets.value.filter(t => String(t.customer_id) === customerId)
})
const relatedInvoices = computed(() => {
  return invoices.value.filter(i => String(i.customer_id) === customerId)
})

const openTicketCount = computed(() =>
  relatedTickets.value.filter(t => t.status !== 'resolved' && t.status !== 'closed').length
)
const outstandingBalanceCents = computed(() =>
  relatedInvoices.value
    .filter(i => i.status !== 'paid' && i.status !== 'void' && i.status !== 'refunded')
    .reduce((sum, i) => sum + ((i.amount_cents as number | undefined) ?? 0), 0)
)

const customerLabel = computed(() => customer.value?.name || customer.value?.email || customerId)

function draftExecutiveSummary() {
  launchChatRequest({
    prompt: `Prepare an internal executive summary for ${customerLabel.value}, covering service health, open tickets, billing risk, approvals, and the next internal owner.`,
    personaId: 'ops',
    outputModeId: 'internal'
  })
}

function draftCustomerUpdate() {
  launchChatRequest({
    prompt: `Draft a customer-facing update for ${customerLabel.value} that covers any install blocker, billing clarification, and support status without sounding defensive.`,
    personaId: 'billing',
    outputModeId: 'customer'
  })
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
      <div>
        <p class="text-xs uppercase tracking-[0.2em] text-muted">
          Internal customer detail
        </p>
        <h1 class="mt-2 text-3xl font-semibold text-highlighted">
          {{ customerLabel }}
        </h1>
        <p class="mt-3 max-w-3xl text-sm leading-7 text-muted">
          {{ customer?.email }}
        </p>
        <!-- TODO Phase 2.x: wire customer.risk / supportTier / facility when backend ships them -->
      </div>

      <div class="flex flex-wrap gap-2">
        <UButton
          color="primary"
          icon="i-lucide-sparkles"
          label="Internal summary"
          @click="draftExecutiveSummary"
        />
        <UButton
          color="neutral"
          icon="i-lucide-mail"
          label="Customer update"
          variant="soft"
          @click="draftCustomerUpdate"
        />
      </div>
    </div>

    <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <p class="text-xs uppercase tracking-[0.2em] text-muted">
          Status
        </p>
        <p class="mt-2 text-lg font-semibold text-highlighted">
          {{ customer?.status ?? '—' }}
        </p>
        <p class="mt-2 text-sm text-muted">
          {{ customer?.created_at ? `Joined ${new Date(String(customer.created_at)).toLocaleDateString()}` : '' }}
        </p>
      </UCard>
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <p class="text-xs uppercase tracking-[0.2em] text-muted">
          Outstanding balance
        </p>
        <p class="mt-2 text-lg font-semibold text-highlighted">
          {{ formatCurrency(outstandingBalanceCents) }}
        </p>
        <p class="mt-2 text-sm text-muted">
          {{ relatedInvoices.length }} invoice{{ relatedInvoices.length === 1 ? '' : 's' }}
        </p>
      </UCard>
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <p class="text-xs uppercase tracking-[0.2em] text-muted">
          Open tickets
        </p>
        <p class="mt-2 text-lg font-semibold text-highlighted">
          {{ openTicketCount }}
        </p>
        <p class="mt-2 text-sm text-muted">
          {{ relatedTickets.length }} total
        </p>
      </UCard>
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <p class="text-xs uppercase tracking-[0.2em] text-muted">
          Orders
        </p>
        <p class="mt-2 text-lg font-semibold text-highlighted">
          {{ relatedOrders.length }}
        </p>
        <p class="mt-2 text-sm text-muted">
          across all statuses
        </p>
        <!-- TODO Phase 2.x: wire customer.lastActivity / primaryContact / billingContact when backend ships them -->
      </UCard>
    </div>

    <div class="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_0.9fr]">
      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <template #header>
          <p class="text-lg font-semibold text-highlighted">
            Orders
          </p>
        </template>

        <div class="space-y-4">
          <div
            v-for="order in relatedOrders"
            :key="order.id"
            class="rounded-[1.35rem] border border-default bg-default/85 p-4"
          >
            <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div class="min-w-0">
                <p class="text-sm font-semibold text-highlighted">
                  {{ order.id }} · {{ order.plan_id }}
                </p>
                <p class="mt-2 text-sm leading-6 text-muted">
                  Status: {{ order.status }}
                </p>
                <!-- TODO Phase 2.x: wire order.summary / owner / internalPriority when backend ships them -->
              </div>

              <UButton
                :to="versionPath(`/admin/orders/${order.id}`)"
                color="neutral"
                icon="i-lucide-arrow-up-right"
                label="Open"
                size="sm"
                trailing
                variant="soft"
              />
            </div>
          </div>

          <p
            v-if="relatedOrders.length === 0"
            class="text-sm text-muted"
          >
            No orders.
          </p>

          <!-- TODO Phase 2.x: wire workspace.services per-customer when backend ships /api/admin/services -->
        </div>
      </UCard>

      <UCard class="border border-default bg-elevated/80 shadow-sm">
        <template #header>
          <p class="text-lg font-semibold text-highlighted">
            Tickets and billing
          </p>
        </template>

        <div class="space-y-4">
          <div
            v-for="ticket in relatedTickets"
            :key="ticket.id"
            class="rounded-[1.35rem] border border-default bg-default/85 p-4"
          >
            <p class="text-sm font-semibold text-highlighted">
              {{ ticket.subject }}
            </p>
            <p class="mt-2 text-sm leading-6 text-muted">
              Status: {{ ticket.status ?? 'open' }}
            </p>
            <!-- TODO Phase 2.x: wire ticket.aiSummary / recommendedOwner when backend ships them -->
          </div>

          <p
            v-if="relatedTickets.length === 0"
            class="text-sm text-muted"
          >
            No tickets.
          </p>

          <div
            v-for="invoice in relatedInvoices"
            :key="invoice.id"
            class="rounded-[1.35rem] border border-default bg-default/85 p-4"
          >
            <p class="text-sm font-semibold text-highlighted">
              {{ invoice.id }}
            </p>
            <p class="mt-2 text-sm leading-6 text-muted">
              {{ formatCurrency((invoice.amount_cents as number | undefined) ?? 0) }} · {{ invoice.status }}
            </p>
            <!-- TODO Phase 2.x: wire invoice.nextAction when backend ships it -->
          </div>

          <p
            v-if="relatedInvoices.length === 0"
            class="text-sm text-muted"
          >
            No invoices.
          </p>
        </div>
      </UCard>
    </div>
  </div>
</template>
