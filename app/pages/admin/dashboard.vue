<script setup lang="ts">
definePageMeta({ layout: 'v1-admin' })
import { computed } from 'vue'
import type { ApexOptions } from 'apexcharts'

const ws = useStaffWorkspace()
await ws.load()
const {
  orders,
  tickets,
  invoices,
  customers,
  servers,
  inventory,
  pendingOrderCount,
  openTicketCount,
  availableBmCount,
  formatCurrency,
} = ws
const { launchChatRequest } = useStaffWorkspaceChatLauncher()

const dashboardCardClass = 'border border-default bg-elevated/92 shadow-[0_18px_60px_rgba(0,0,0,0.18)]'
const sparkCategories = ['Apr 19', 'Apr 20', 'Apr 21', 'Apr 22', 'Apr 23', 'Apr 24', 'Apr 25', 'Apr 26']
// Static decorative spark data — no time-series API yet
// TODO Phase 2.x: replace with real time-series from /api/admin/metrics
const ordersQueueSeries = [3, 3, 2, 2, 2, 1, 1, 1]
const ticketsSparkSeries = [5, 5, 4, 4, 4, 4, 3, 3]
const exposureSeries = [310, 328, 345, 371, 398, 421, 446, 463]
const revenueCategories = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr']
const recurringRevenueSeries = [214, 221, 224, 228, 228, 228]
const oneTimeWorkSeries = [0, 0, 58, 150, 0, 200]

// Real KPI: open receivables = sum of unpaid invoices (amount_cents)
const openReceivablesCents = computed(() => {
  return invoices.value
    .filter(i => i.status !== 'paid' && i.status !== 'void' && i.status !== 'refunded')
    .reduce((sum, i) => sum + (i.amount_cents ?? 0), 0)
})

const openInvoiceCount = computed(() => {
  return invoices.value.filter(i => i.status !== 'paid' && i.status !== 'void' && i.status !== 'refunded').length
})

const queueRows = computed(() => {
  const orderRows = orders.value.slice(0, 4).map(order => ({
    id: order.id,
    type: 'Order',
    label: order.id,
    detail: `${order.plan_id ?? ''}${order.customer_id ? ` · customer ${String(order.customer_id).slice(0, 8)}` : ''}`,
    state: order.status,
    to: versionPath(`/admin/orders/${order.id}`)
  }))

  const ticketRows = tickets.value
    .filter(t => t.status !== 'resolved' && t.status !== 'closed')
    .slice(0, 4)
    .map(t => ({
      id: t.id,
      type: 'Ticket',
      label: t.subject,
      detail: t.customer_id ? `Customer ${String(t.customer_id).slice(0, 8)}` : '',
      state: t.status ?? 'open',
      to: versionPath('/admin/tickets')
    }))

  return [...orderRows, ...ticketRows]
})

const revenueChartSeries = computed(() => {
  return [
    {
      name: 'Recurring',
      type: 'area',
      data: recurringRevenueSeries
    },
    {
      name: 'One-time work',
      type: 'column',
      data: oneTimeWorkSeries
    }
  ]
})

const revenueChartOptions = computed<ApexOptions>(() => ({
  chart: {
    background: 'transparent',
    stacked: false
  },
  colors: ['var(--ui-primary)', 'var(--ui-warning)'],
  fill: {
    type: ['gradient', 'solid'],
    gradient: {
      opacityFrom: 0.34,
      opacityTo: 0.04,
      shadeIntensity: 0
    }
  },
  grid: {
    borderColor: 'var(--ui-border-muted)',
    padding: { left: 8, right: 8, top: 8, bottom: -8 }
  },
  legend: {
    show: true,
    position: 'top',
    horizontalAlign: 'left',
    fontSize: '12px',
    labels: { colors: 'var(--ui-text-muted)' }
  },
  plotOptions: {
    bar: { borderRadius: 4, columnWidth: '38%' }
  },
  stroke: { curve: 'smooth', width: [2.6, 0] },
  tooltip: { shared: true, intersect: false },
  xaxis: { categories: revenueCategories },
  yaxis: [
    {
      labels: {
        formatter(value) {
          return `$${Math.round(value)}`
        }
      }
    }
  ]
}))

const ordersSparkOptions = computed<ApexOptions>(() => ({
  chart: { sparkline: { enabled: true } },
  colors: ['var(--ui-warning)'],
  fill: {
    type: 'gradient',
    gradient: { opacityFrom: 0.32, opacityTo: 0.04, shadeIntensity: 0 }
  },
  grid: { show: false },
  stroke: { width: 2.2 },
  xaxis: { categories: sparkCategories, labels: { show: false } },
  yaxis: { show: false }
}))

const ticketsSparkOptions = computed<ApexOptions>(() => ({
  chart: { sparkline: { enabled: true } },
  colors: ['var(--ui-primary)'],
  fill: {
    type: 'gradient',
    gradient: { opacityFrom: 0.2, opacityTo: 0.03, shadeIntensity: 0 }
  },
  grid: { show: false },
  stroke: { width: 2.4 },
  xaxis: { categories: sparkCategories, labels: { show: false } },
  yaxis: { show: false }
}))

const exposureSparkOptions = computed<ApexOptions>(() => ({
  chart: { sparkline: { enabled: true } },
  colors: ['var(--ui-success)'],
  fill: {
    type: 'gradient',
    gradient: { opacityFrom: 0.3, opacityTo: 0.04, shadeIntensity: 0 }
  },
  grid: { show: false },
  stroke: { width: 2.4 },
  tooltip: {
    y: {
      formatter(value: number) {
        return formatCurrency(value * 100)
      }
    }
  },
  xaxis: { categories: sparkCategories, labels: { show: false } },
  yaxis: { show: false }
}))

const inventorySparkOptions = computed<ApexOptions>(() => ({
  chart: { sparkline: { enabled: true } },
  colors: ['var(--ui-text-muted)'],
  grid: { show: false },
  plotOptions: { bar: { borderRadius: 3, columnWidth: '62%' } },
  xaxis: { categories: sparkCategories, labels: { show: false } },
  yaxis: { show: false }
}))

function launchQueueBrief() {
  launchChatRequest({
    prompt: 'Summarize the internal queue, identify what can move today, and flag the customer blockers that still need a response.',
    personaId: 'ops',
    outputModeId: 'internal'
  })
}

function draftCustomerUpdate() {
  launchChatRequest({
    prompt: 'Draft a customer-facing update covering install prep, the open billing question, and the next approval dependency.',
    personaId: 'billing',
    outputModeId: 'customer'
  })
}

function getQueueStateColor(state: string) {
  if (state === 'resolved' || state === 'approved' || state === 'online' || state === 'confirmed') {
    return 'success'
  }
  if (state === 'draft' || state === 'waiting' || state === 'pending') {
    return 'warning'
  }
  return 'neutral'
}
</script>

<template>
  <div class="space-y-8">
    <section class="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
      <div class="max-w-3xl">
        <h1 class="text-3xl font-semibold tracking-tight text-highlighted sm:text-[2.35rem]">
          Dashboard
        </h1>
        <p class="mt-3 max-w-2xl text-sm leading-7 text-muted sm:text-[15px]">
          Internal queue control. Orders, tickets, inventory, and billing exposure stay visible in one admin surface.
        </p>
      </div>

      <div class="flex flex-wrap gap-3">
        <UButton
          color="neutral"
          icon="i-lucide-sparkles"
          label="Queue brief"
          size="sm"
          variant="ghost"
          @click="launchQueueBrief"
        />
        <UButton
          color="primary"
          icon="i-lucide-mail"
          label="Draft update"
          size="sm"
          @click="draftCustomerUpdate"
        />
      </div>
    </section>

    <section class="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
      <UCard :class="dashboardCardClass">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Orders pending
            </p>
            <p class="mt-4 text-4xl font-semibold tracking-tight text-highlighted">
              {{ pendingOrderCount }}
            </p>
            <div class="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
              <span>Awaiting confirmation</span>
              <span class="text-warning">queue</span>
            </div>
          </div>

          <UIcon
            class="mt-1 size-5 text-dimmed"
            name="i-lucide-package-check"
          />
        </div>

        <div class="mt-5 h-20">
          <WorkspaceApexChart
            height="100%"
            :options="ordersSparkOptions"
            :series="[{ name: 'Orders waiting', data: ordersQueueSeries }]"
            type="area"
          />
        </div>
      </UCard>

      <UCard :class="dashboardCardClass">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Open tickets
            </p>
            <p class="mt-4 text-4xl font-semibold tracking-tight text-highlighted">
              {{ openTicketCount }}
            </p>
            <div class="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
              <span>Active load</span>
              <span class="text-primary">support</span>
            </div>
          </div>

          <UIcon
            class="mt-1 size-5 text-dimmed"
            name="i-lucide-life-buoy"
          />
        </div>

        <div class="mt-5 h-20">
          <WorkspaceApexChart
            height="100%"
            :options="ticketsSparkOptions"
            :series="[{ name: 'Open tickets', data: ticketsSparkSeries }]"
            type="area"
          />
        </div>
      </UCard>

      <UCard :class="dashboardCardClass">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Available BMs
            </p>
            <p class="mt-4 text-4xl font-semibold tracking-tight text-highlighted">
              {{ availableBmCount }}
            </p>
            <div class="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
              <span>In service, unrented</span>
              <span class="text-muted">capacity</span>
            </div>
          </div>

          <UIcon
            class="mt-1 size-5 text-dimmed"
            name="i-lucide-server"
          />
        </div>

        <div class="mt-5 h-20">
          <WorkspaceApexChart
            height="100%"
            :options="inventorySparkOptions"
            :series="[{ name: 'Available BMs', data: [2, 2, 2, 2, 2, 1, 1, 1] }]"
            type="bar"
          />
        </div>
      </UCard>

      <UCard :class="dashboardCardClass">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Open receivables
            </p>
            <p class="mt-4 text-4xl font-semibold tracking-tight text-highlighted">
              {{ formatCurrency(openReceivablesCents) }}
            </p>
            <div class="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
              <span>{{ openInvoiceCount }} invoice{{ openInvoiceCount === 1 ? '' : 's' }} open</span>
              <span class="text-success">tracked</span>
            </div>
          </div>

          <UIcon
            class="mt-1 size-5 text-dimmed"
            name="i-lucide-receipt-text"
          />
        </div>

        <div class="mt-5 h-20">
          <WorkspaceApexChart
            height="100%"
            :options="exposureSparkOptions"
            :series="[{ name: 'Open receivables', data: exposureSeries }]"
            type="area"
          />
        </div>
      </UCard>
    </section>

    <section class="grid gap-6 xl:grid-cols-[minmax(0,1.12fr)_0.88fr]">
      <UCard :class="dashboardCardClass">
        <template #header>
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-lg font-semibold text-highlighted">
                Queue pressure
              </p>
              <p class="mt-1 text-sm text-muted">
                Recurring revenue stays steady while one-time work clusters around install prep and customer-facing support.
              </p>
            </div>
          </div>
        </template>

        <div class="h-[18rem]">
          <WorkspaceApexChart
            height="100%"
            :options="revenueChartOptions"
            :series="revenueChartSeries"
            type="line"
          />
        </div>
      </UCard>

      <UCard :class="dashboardCardClass">
        <template #header>
          <p class="text-lg font-semibold text-highlighted">
            Footprint
          </p>
        </template>

        <div class="space-y-3">
          <div class="flex items-center justify-between gap-3 text-sm">
            <span class="text-muted">Customers</span>
            <span class="font-semibold text-highlighted">{{ customers.length }}</span>
          </div>
          <div class="flex items-center justify-between gap-3 text-sm">
            <span class="text-muted">Servers</span>
            <span class="font-semibold text-highlighted">{{ servers.length }}</span>
          </div>
          <div class="flex items-center justify-between gap-3 text-sm">
            <span class="text-muted">Inventory</span>
            <span class="font-semibold text-highlighted">{{ inventory.length }}</span>
          </div>
          <div class="flex items-center justify-between gap-3 text-sm">
            <span class="text-muted">Open invoices</span>
            <span class="font-semibold text-highlighted">{{ openInvoiceCount }}</span>
          </div>
          <div class="flex items-center justify-between gap-3 text-sm">
            <span class="text-muted">Open receivables</span>
            <span class="font-semibold text-highlighted">{{ formatCurrency(openReceivablesCents) }}</span>
          </div>
        </div>

        <div class="mt-5 grid gap-3 sm:grid-cols-2">
          <UButton
            color="neutral"
            icon="i-lucide-users-round"
            label="Customers"
            :to="versionPath('/admin/customers')"
            variant="soft"
          />
          <UButton
            color="primary"
            icon="i-lucide-mail-plus"
            label="Draft reply"
            @click="draftCustomerUpdate"
          />
        </div>

        <!-- TODO Phase 2.x: wire workspace.queueSummary aggregates (open tickets by queue, etc.) when backend ships them -->
        <!-- TODO Phase 2.x: wire primaryCustomer / activeRack / activeOrder / queue mix donut when backend ships customer aggregates -->
      </UCard>
    </section>

    <section>
      <UCard :class="dashboardCardClass">
        <template #header>
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-lg font-semibold text-highlighted">
                Queue items
              </p>
              <p class="mt-1 text-sm text-muted">
                Latest orders and open tickets.
              </p>
            </div>

            <UButton
              color="neutral"
              icon="i-lucide-arrow-up-right"
              label="Open tickets"
              size="sm"
              :to="versionPath('/admin/tickets')"
              trailing
              variant="ghost"
            />
          </div>
        </template>

        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-default text-sm">
            <thead>
              <tr class="text-left text-xs uppercase tracking-[0.18em] text-dimmed">
                <th class="pb-3 pr-4 font-medium">Workload</th>
                <th class="pb-3 pr-4 font-medium">Type</th>
                <th class="pb-3 pr-4 font-medium">Detail</th>
                <th class="pb-3 pr-4 font-medium">State</th>
                <th class="pb-3 text-right font-medium">Open</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-default/80">
              <tr
                v-for="row in queueRows"
                :key="row.id"
              >
                <td class="py-4 pr-4 align-top">
                  <p class="font-semibold text-highlighted">
                    {{ row.label }}
                  </p>
                </td>
                <td class="py-4 pr-4 align-top text-muted">
                  {{ row.type }}
                </td>
                <td class="py-4 pr-4 align-top text-muted">
                  {{ row.detail }}
                </td>
                <td class="py-4 pr-4 align-top">
                  <UBadge
                    :color="getQueueStateColor(row.state)"
                    variant="soft"
                  >
                    {{ row.state }}
                  </UBadge>
                </td>
                <td class="py-4 text-right align-top">
                  <UButton
                    color="neutral"
                    icon="i-lucide-arrow-up-right"
                    label="Open"
                    size="sm"
                    :to="row.to"
                    trailing
                    variant="soft"
                  />
                </td>
              </tr>
              <tr v-if="queueRows.length === 0">
                <td
                  class="py-6 text-center text-sm text-muted"
                  colspan="5"
                >
                  No active queue items.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- TODO Phase 2.x: wire ticket.queue (Operations/Billing/Security) + recommendedOwner + aiSummary when backend ships them -->
        <!-- TODO Phase 2.x: re-introduce queue-mix donut chart when ticket.queue field exists -->
      </UCard>
    </section>

    <!-- TODO Phase 2.x: wire workspace.approvals when backend ships pending-approval queue -->
    <!-- TODO Phase 2.x: wire workspace.auditLogs / activity timeline when backend ships /api/admin/audit-events -->
  </div>
</template>
