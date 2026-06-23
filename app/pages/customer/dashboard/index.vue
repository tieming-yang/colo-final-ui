<script setup lang="ts">
definePageMeta({ layout: 'v1-customer' })
import { computed } from 'vue'
import type { ApexOptions } from 'apexcharts'

const ws = useCustomerWorkspace()
await ws.load()
const {
  workspace,
  account,
  company,
  activeService,
  currentOrder,
  latestInvoice,
  openTickets,
  tickets,
  formatCurrency,
} = ws
const route = useRoute()

const compactNumberFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 1,
  notation: 'compact'
})

const dashboardCardClass = 'border border-default bg-elevated/92 shadow-[0_18px_60px_rgba(0,0,0,0.18)]'
const sparkCategories = ['Apr 1', 'Apr 4', 'Apr 7', 'Apr 10', 'Apr 13', 'Apr 16', 'Apr 19', 'Apr 22', 'Apr 25', 'Apr 28']
// TODO Phase 2.x: replace static spark/timeline series with real telemetry from /api/me/usage when backend ships it
const powerDrawSeries = [386, 392, 398, 401, 407, 409, 404, 410, 412, 412]
const egressSeries = [1.76, 1.82, 1.8, 1.94, 1.89, 2.01, 2.04, 2.13, 2.08, 2.14]
const blockedTrafficSeries = [742000, 801000, 836000, 892000, 978000, 1011000, 1089000, 1134000, 1198000, 1248902]
const usageTimelineLabels = ['Apr 1', 'Apr 5', 'Apr 9', 'Apr 13', 'Apr 17', 'Apr 21', 'Apr 25', 'Apr 29']
const powerTimelineSeries = [372, 384, 398, 406, 401, 413, 421, 412]
const bandwidthTimelineSeries = [68, 72, 79, 83, 81, 89, 93, 82]

const protectedIpSummary = {
  active: 14,
  available: 29,
  reserved: 6
}

const protectedIpBlockValues = [82, 79, 86, 84, 88, 90, 87, 85, 91, 89, 92, 90, 88, 86] as const
const protectedIpBlocks = Array.from({ length: 14 }, (_, index) => ({
  label: `Protected slot ${index + 1}`,
  value: protectedIpBlockValues[index]!
}))

// Real server rows from dashboard.servers.items. Mock had richer fields (unit/power/port/uptime)
// that the backend does not yet ship — fall back to em-dash for unbacked columns.
const serverRows = computed(() => {
  const items = workspace.value.dashboard?.servers?.items ?? []
  return items.map((srv) => ({
    hostname: (srv.hostname as string | undefined) ?? srv.make_model ?? srv.id,
    unit: (srv.unit as string | undefined) ?? '—',
    status: srv.status,
    power: (srv.power as string | undefined) ?? '—',
    port: (srv.port as string | undefined) ?? '—',
    uptime: (srv.uptime as string | undefined) ?? '—',
    action: srv.status === 'shipping' ? 'awaiting' : 'open',
  }))
})

const activitySegments = computed(() => {
  const waiting = tickets.value.filter(ticket => ticket.status === 'waiting-customer').length
  const active = tickets.value.filter(ticket => ticket.status === 'open').length
  const draft = tickets.value.filter(ticket => ticket.status === 'draft').length

  return [
    {
      label: 'Waiting on customer',
      value: waiting,
      color: 'var(--ui-warning)'
    },
    {
      label: 'Open with team',
      value: active,
      color: 'var(--ui-primary)'
    },
    {
      label: 'Expert draft',
      value: draft,
      color: 'var(--ui-success)'
    }
  ].filter(segment => segment.value > 0)
})

// TODO Phase 2.x: render activity feed from workspace.audit[] once backend audit shape stabilises.
// For now, surface a small adapter from audit entries when available; otherwise hide.
const activityFeed = computed(() => {
  const audit = workspace.value.audit ?? []
  return audit.slice(0, 3).map((entry) => ({
    id: entry.id,
    icon: 'i-lucide-activity',
    title: entry.action,
    detail: '',
    timestamp: entry.ts,
    badge: 'Audit',
    badgeColor: 'neutral' as const,
  }))
})

const usageChartSeries = computed(() => {
  return [
    {
      name: 'Power draw',
      type: 'area',
      data: powerTimelineSeries
    },
    {
      name: 'Egress avg',
      type: 'line',
      data: bandwidthTimelineSeries
    }
  ]
})

const activityDonutSeries = computed(() => {
  return activitySegments.value.map(segment => segment.value)
})

const isV1CustomerRoute = computed(() => route.path.startsWith('/customer'))
const serviceRouteTarget = computed(() => {
  if (isV1CustomerRoute.value) return versionPath('/customer/services')
  const sid = activeService.value?.id
  return sid ? versionPath(`/customer/services/${sid}`) : versionPath('/customer/services')
})
const serviceRouteLabel = computed(() => {
  return isV1CustomerRoute.value ? 'Open services' : 'View service'
})

const usageChartOptions = computed<ApexOptions>(() => ({
  chart: {
    background: 'transparent',
    stacked: false
  },
  colors: ['var(--ui-primary)', 'var(--ui-text-muted)'],
  fill: {
    type: ['gradient', 'solid'],
    gradient: {
      opacityFrom: 0.34,
      opacityTo: 0.02,
      shadeIntensity: 0
    }
  },
  grid: {
    borderColor: 'var(--ui-border-muted)',
    padding: {
      left: 8,
      right: 8,
      top: 8,
      bottom: -8
    }
  },
  legend: {
    show: true,
    fontSize: '12px',
    labels: {
      colors: 'var(--ui-text-muted)'
    },
    position: 'top',
    horizontalAlign: 'left'
  },
  stroke: {
    curve: 'smooth',
    width: [2.6, 2]
  },
  tooltip: {
    shared: true,
    intersect: false
  },
  xaxis: {
    categories: usageTimelineLabels,
    labels: {
      rotate: 0
    }
  },
  yaxis: [
    {
      labels: {
        formatter(value) {
          return `${Math.round(value)}W`
        }
      }
    },
    {
      opposite: true,
      labels: {
        formatter(value) {
          return `${Math.round(value)} Mbps`
        }
      }
    }
  ]
}))

const powerSparkOptions = computed<ApexOptions>(() => ({
  chart: {
    sparkline: {
      enabled: true
    }
  },
  colors: ['var(--ui-primary)'],
  fill: {
    type: 'gradient',
    gradient: {
      opacityFrom: 0.28,
      opacityTo: 0.04,
      shadeIntensity: 0
    }
  },
  grid: { show: false },
  stroke: {
    width: 2.4
  },
  tooltip: {
    y: {
      formatter(value) {
        return `${Math.round(value)}W`
      }
    }
  },
  xaxis: {
    categories: sparkCategories,
    labels: { show: false }
  },
  yaxis: {
    show: false
  }
}))

const egressSparkOptions = computed<ApexOptions>(() => ({
  chart: {
    sparkline: {
      enabled: true
    }
  },
  colors: ['var(--ui-text-muted)'],
  fill: {
    type: 'gradient',
    gradient: {
      opacityFrom: 0.18,
      opacityTo: 0.02,
      shadeIntensity: 0
    }
  },
  grid: { show: false },
  stroke: {
    width: 2.4
  },
  tooltip: {
    y: {
      formatter(value) {
        return `${value.toFixed(2)} TB`
      }
    }
  },
  xaxis: {
    categories: sparkCategories,
    labels: { show: false }
  },
  yaxis: {
    show: false
  }
}))

const protectedIpSparkOptions = computed<ApexOptions>(() => ({
  chart: {
    sparkline: {
      enabled: true
    }
  },
  colors: ['var(--ui-success)'],
  grid: { show: false },
  plotOptions: {
    bar: {
      borderRadius: 2,
      columnWidth: '88%',
      distributed: true
    }
  },
  tooltip: {
    y: {
      formatter(value) {
        return `${value}% healthy`
      }
    }
  },
  xaxis: {
    categories: protectedIpBlocks.map(block => block.label),
    labels: { show: false }
  },
  yaxis: {
    max: 100,
    show: false
  }
}))

const blockedSparkOptions = computed<ApexOptions>(() => ({
  chart: {
    sparkline: {
      enabled: true
    }
  },
  colors: ['var(--ui-warning)'],
  grid: { show: false },
  plotOptions: {
    bar: {
      borderRadius: 3,
      columnWidth: '66%'
    }
  },
  tooltip: {
    y: {
      formatter(value) {
        return compactNumberFormatter.format(value)
      }
    }
  },
  xaxis: {
    categories: sparkCategories,
    labels: { show: false }
  },
  yaxis: {
    show: false
  }
}))

const activityDonutOptions = computed<ApexOptions>(() => ({
  chart: {
    background: 'transparent'
  },
  colors: activitySegments.value.map(segment => segment.color),
  labels: activitySegments.value.map(segment => segment.label),
  legend: {
    show: false
  },
  plotOptions: {
    pie: {
      donut: {
        size: '74%',
        labels: {
          show: true,
          name: {
            show: true,
            color: 'var(--ui-text-dimmed)',
            fontSize: '11px',
            offsetY: 20
          },
          total: {
            show: true,
            color: 'var(--ui-text-highlighted)',
            fontSize: '28px',
            fontWeight: '600',
            label: 'Open work',
            formatter() {
              return String(openTickets.value.length)
            }
          },
          value: {
            show: false
          }
        }
      }
    }
  },
  stroke: {
    colors: ['var(--ui-bg)'],
    width: 4
  },
  tooltip: {
    y: {
      formatter(value) {
        return `${value} items`
      }
    }
  }
}))

// Outstanding balance derived client-side from invoices[] (sum unpaid amount_cents).
// Real composable does not expose billing.summary.* — see TODO below.
const outstandingBalanceCents = computed(() => {
  const items = workspace.value.dashboard?.invoices?.items ?? []
  return items
    .filter(i => i.status !== 'paid')
    .reduce((sum, i) => sum + (i.amount_cents ?? 0), 0)
})

// TODO Phase 2.x: re-wire "Export usage" + "Install plan" CTAs to the new
// chat surface once the customer-side overlay (deleted with V1CustomerChat in
// Phase 1.6) lands its replacement. Until then, route to ticket creation so
// the buttons are not dead.
</script>

<template>
  <div class="space-y-8">
    <section class="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
      <div class="max-w-3xl">
        <h1 class="text-3xl font-semibold tracking-tight text-highlighted sm:text-[2.35rem]">
          Dashboard
        </h1>
        <p
          v-if="company"
          class="mt-3 max-w-2xl text-sm leading-7 text-muted sm:text-[15px]"
        >
          {{ company }}<span v-if="currentOrder"> · {{ currentOrder.id }} install follow-through, power, ports, protected IPs, and current billing context stay visible in one customer view.</span>
        </p>
      </div>

      <div class="flex flex-wrap gap-3">
        <UButton
          color="neutral"
          icon="i-lucide-download"
          label="Export usage"
          size="sm"
          variant="ghost"
          :to="versionPath('/customer/tickets/new')"
        />
        <UButton
          color="primary"
          icon="i-lucide-plus"
          label="New order"
          size="sm"
          :to="versionPath('/order')"
        />
      </div>
    </section>

    <!-- TODO Phase 2.x: replace placeholder KPI tiles with real telemetry once /api/me/usage ships -->
    <section class="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
      <UCard :class="dashboardCardClass">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Power draw
            </p>
            <p class="mt-4 text-4xl font-semibold tracking-tight text-highlighted">
              412<span class="ml-1 text-lg text-muted">W</span>
            </p>
            <div class="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
              <span>of 680W commit</span>
              <span class="text-success">↗ 3.2%</span>
            </div>
          </div>

          <UIcon
            class="mt-1 size-5 text-dimmed"
            name="i-lucide-zap"
          />
        </div>

        <div class="mt-5 h-20">
          <WorkspaceApexChart
            height="100%"
            :options="powerSparkOptions"
            :series="[{ name: 'Power draw', data: powerDrawSeries }]"
            type="area"
          />
        </div>
      </UCard>

      <UCard :class="dashboardCardClass">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Egress, 30d
            </p>
            <p class="mt-4 text-4xl font-semibold tracking-tight text-highlighted">
              2.14<span class="ml-1 text-lg text-muted">TB</span>
            </p>
            <div class="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
              <span>avg 82 Mbps · 1 Gbps port</span>
              <span class="text-warning">↗ 14.0%</span>
            </div>
          </div>

          <UIcon
            class="mt-1 size-5 text-dimmed"
            name="i-lucide-activity"
          />
        </div>

        <div class="mt-5 h-20">
          <WorkspaceApexChart
            height="100%"
            :options="egressSparkOptions"
            :series="[{ name: 'Egress', data: egressSeries }]"
            type="area"
          />
        </div>
      </UCard>

      <UCard :class="dashboardCardClass">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Protected IPs
            </p>
            <p class="mt-4 text-4xl font-semibold tracking-tight text-highlighted">
              {{ protectedIpSummary.active }}<span class="ml-1 text-lg text-muted">/{{ protectedIpSummary.available }} + {{ protectedIpSummary.reserved }}</span>
            </p>
            <div class="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
              <span>upstream filtering on</span>
              <span class="text-success">• all healthy</span>
            </div>
          </div>

          <UIcon
            class="mt-1 size-5 text-dimmed"
            name="i-lucide-shield-check"
          />
        </div>

        <div class="mt-5 h-20">
          <WorkspaceApexChart
            height="100%"
            :options="protectedIpSparkOptions"
            :series="[{ name: 'Protected IPs', data: protectedIpBlocks.map(block => block.value) }]"
            type="bar"
          />
        </div>
      </UCard>

      <UCard :class="dashboardCardClass">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Blocked, 24h
            </p>
            <p class="mt-4 text-4xl font-semibold tracking-tight text-highlighted">
              {{ compactNumberFormatter.format(blockedTrafficSeries.at(-1) ?? 0) }}
            </p>
            <div class="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
              <span>SwarmTrap upstream</span>
              <span class="text-warning">↗ 8.1%</span>
            </div>
          </div>

          <UIcon
            class="mt-1 size-5 text-dimmed"
            name="i-lucide-shield"
          />
        </div>

        <div class="mt-5 h-20">
          <WorkspaceApexChart
            height="100%"
            :options="blockedSparkOptions"
            :series="[{ name: 'Blocked traffic', data: blockedTrafficSeries }]"
            type="bar"
          />
        </div>
      </UCard>
    </section>

    <section class="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_420px]">
      <UCard :class="dashboardCardClass">
        <template #header>
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p class="text-xl font-semibold text-highlighted">
                Rack usage
              </p>
              <p
                v-if="activeService"
                class="mt-2 text-sm text-muted"
              >
                {{ activeService.make_model }} · power draw and egress trend over the current billing window.
              </p>
            </div>

            <UButton
              color="neutral"
              icon="i-lucide-sparkles"
              label="Install plan"
              size="sm"
              variant="ghost"
              :to="versionPath('/customer/orders')"
            />
          </div>
        </template>

        <div class="h-[320px]">
          <WorkspaceApexChart
            height="100%"
            :options="usageChartOptions"
            :series="usageChartSeries"
            type="line"
          />
        </div>
      </UCard>

      <UCard
        v-if="latestInvoice"
        :class="dashboardCardClass"
      >
        <template #header>
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-xl font-semibold text-highlighted">
                Current invoice
              </p>
              <p class="mt-1 text-sm text-muted">
                {{ latestInvoice.id }}
              </p>
            </div>

            <UBadge
              color="warning"
              variant="soft"
            >
              {{ latestInvoice.status }}
            </UBadge>
          </div>
        </template>

        <div class="space-y-6">
          <div>
            <p class="text-4xl font-semibold tracking-tight text-highlighted">
              {{ formatCurrency(latestInvoice.amount_cents) }}
              <span class="ml-2 text-sm font-medium uppercase tracking-[0.18em] text-muted">USD</span>
            </p>
            <p class="mt-3 text-sm text-muted">
              Outstanding balance across unpaid invoices: {{ formatCurrency(outstandingBalanceCents) }}.
            </p>
          </div>

          <!-- TODO Phase 2.x: wire invoice line-items when backend ships /api/me/invoices/<id> with line_items[] -->

          <div class="flex items-center gap-3">
            <UButton
              block
              color="primary"
              label="Pay now"
              :to="versionPath('/customer/billing')"
            />
            <UButton
              color="neutral"
              icon="i-lucide-file-text"
              square
              :to="versionPath('/customer/billing')"
              variant="ghost"
            />
          </div>
        </div>
      </UCard>
    </section>

    <section class="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_420px]">
      <UCard :class="dashboardCardClass">
        <template #header>
          <div class="flex items-start justify-between gap-4">
            <div>
              <p class="text-xl font-semibold text-highlighted">
                Servers
              </p>
              <p
                v-if="company"
                class="mt-2 text-sm text-muted"
              >
                {{ company }}
              </p>
            </div>

            <UButton
              color="neutral"
              icon="i-lucide-arrow-up-right"
              :label="serviceRouteLabel"
              size="sm"
              :to="serviceRouteTarget"
              variant="ghost"
            />
          </div>
        </template>

        <div class="overflow-x-auto">
          <table class="min-w-full border-separate border-spacing-0 text-left text-sm">
            <thead>
              <tr class="text-xs uppercase tracking-[0.18em] text-dimmed">
                <th class="border-b border-default/80 px-4 py-3 font-medium">Hostname</th>
                <th class="border-b border-default/80 px-4 py-3 font-medium">Status</th>
                <th class="border-b border-default/80 px-4 py-3 font-medium">Power</th>
                <th class="border-b border-default/80 px-4 py-3 font-medium">Port</th>
                <th class="border-b border-default/80 px-4 py-3 font-medium">Uptime</th>
                <th class="border-b border-default/80 px-4 py-3 font-medium text-right">IPMI</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="row in serverRows"
                :key="row.hostname"
                class="text-muted"
              >
                <td class="border-b border-default/70 px-4 py-4">
                  <div class="flex items-center gap-3">
                    <span
                      class="size-2 rounded-full"
                      :class="row.status === 'online' ? 'bg-success' : row.status === 'rebooting' ? 'bg-warning' : 'bg-primary'"
                    />
                    <span class="font-medium text-highlighted">{{ row.hostname }}</span>
                    <span class="text-dimmed">{{ row.unit }}</span>
                  </div>
                </td>
                <td class="border-b border-default/70 px-4 py-4">
                  <UBadge
                    :color="row.status === 'online' ? 'success' : row.status === 'rebooting' ? 'warning' : 'primary'"
                    variant="soft"
                  >
                    {{ row.status }}
                  </UBadge>
                </td>
                <td class="border-b border-default/70 px-4 py-4 text-highlighted">
                  {{ row.power }}
                </td>
                <td class="border-b border-default/70 px-4 py-4 text-highlighted">
                  {{ row.port }}
                </td>
                <td class="border-b border-default/70 px-4 py-4 text-highlighted">
                  {{ row.uptime }}
                </td>
                <td class="border-b border-default/70 px-4 py-4 text-right">
                  <span class="font-medium text-primary">
                    {{ row.action }}
                  </span>
                </td>
              </tr>
              <tr v-if="!serverRows.length">
                <td
                  class="px-4 py-6 text-center text-muted"
                  colspan="6"
                >
                  No servers yet.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </UCard>

      <UCard :class="dashboardCardClass">
        <template #header>
          <div>
            <p class="text-xl font-semibold text-highlighted">
              Work mix
            </p>
            <p class="mt-2 text-sm text-muted">
              Open items across install prep, billing follow-up, and expert review.
            </p>
          </div>
        </template>

        <div class="space-y-5">
          <div class="mx-auto h-[220px] max-w-[260px]">
            <WorkspaceApexChart
              v-if="activityDonutSeries.length"
              height="100%"
              :options="activityDonutOptions"
              :series="activityDonutSeries"
              type="donut"
            />
            <p
              v-else
              class="flex h-full items-center justify-center text-sm text-muted"
            >
              No open work right now.
            </p>
          </div>

          <div class="space-y-3">
            <div
              v-for="segment in activitySegments"
              :key="segment.label"
              class="flex items-center justify-between gap-3 rounded-2xl border border-default bg-default/85 px-4 py-3"
            >
              <span class="flex items-center gap-3 text-sm text-highlighted">
                <span
                  class="size-2.5 rounded-full"
                  :style="{ backgroundColor: segment.color }"
                />
                {{ segment.label }}
              </span>
              <span class="text-sm font-semibold text-highlighted">
                {{ segment.value }}
              </span>
            </div>
          </div>
        </div>
      </UCard>
    </section>

    <section v-if="activityFeed.length">
      <div class="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="text-2xl font-semibold text-highlighted">
            Recent activity
          </p>
          <p class="mt-2 text-sm text-muted">
            Last entries from your audit log.
          </p>
        </div>

        <UButton
          color="neutral"
          icon="i-lucide-arrow-up-right"
          label="Open tickets"
          size="sm"
          :to="versionPath('/customer/tickets')"
          variant="ghost"
        />
      </div>

      <UCard :class="dashboardCardClass">
        <div class="space-y-3">
          <div
            v-for="item in activityFeed"
            :key="item.id"
            class="rounded-[1.45rem] border border-default bg-default/82 px-4 py-4"
          >
            <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-3">
                  <span class="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <UIcon
                      class="size-4.5"
                      :name="item.icon"
                    />
                  </span>
                  <p class="text-sm font-medium leading-6 text-highlighted">
                    {{ item.title }}
                  </p>
                </div>
                <p
                  v-if="item.detail"
                  class="mt-3 pl-12 text-sm leading-6 text-muted"
                >
                  {{ item.detail }}
                </p>
                <p class="mt-3 pl-12 text-xs uppercase tracking-[0.18em] text-dimmed">
                  {{ item.timestamp }}<span v-if="company"> · {{ company }}</span>
                </p>
              </div>

              <UBadge
                :color="item.badgeColor"
                variant="soft"
              >
                {{ item.badge }}
              </UBadge>
            </div>
          </div>
        </div>
      </UCard>
    </section>
  </div>
</template>
