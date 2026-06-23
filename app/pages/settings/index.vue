<script setup lang="ts">
definePageMeta({ layout: 'v1-settings' })
import { computed, ref } from 'vue'
import type { ApexOptions } from 'apexcharts'

const ws = useSettingsWorkspace()
await ws.load()
const {
  systemKeys,
  cronJobs,
  modules,
  health,
  stripeEvents,
  smsSends,
  emailSends,
  failingCronCount,
  failedModuleCount,
  triggerCron,
  isSensitiveCategory,
} = ws

const dashboardCardClass = 'border border-default bg-elevated/92 shadow-[0_18px_60px_rgba(0,0,0,0.18)]'

// ---------- top-level KPI counters -----------------------------------------

const dbOk = computed(() => Boolean(health.value?.db_ok))
const moduleCount = computed(() => Number(health.value?.module_count ?? modules.value.length))
const totalCronCount = computed(() => cronJobs.value.length)
const totalKeyCount = computed(() => systemKeys.value.length)

const apiKeyCount = computed(() =>
  systemKeys.value.filter(k => isSensitiveCategory(k.category)).length,
)

// "Integrations" = system_config rows under api_keys.* — a rough proxy for vendor links.
const integrationCategories = computed(() => {
  const cats = new Set<string>()
  for (const k of systemKeys.value) {
    if (isSensitiveCategory(k.category)) cats.add(String(k.category))
  }
  return Array.from(cats).sort()
})

// ---------- modules mini list ----------------------------------------------

type ModuleRow = (typeof modules.value)[number]

const moduleStateColor = (m: ModuleRow): 'success' | 'error' | 'warning' | 'neutral' => {
  const s = String(m.state ?? '')
  if (s === 'installed' || s === 'enabled' || s === 'ok') return 'success'
  if (s === 'failed' || s === 'error') return 'error'
  if (s === 'pending' || s === 'upgrading') return 'warning'
  return 'neutral'
}

const sortedModules = computed<ModuleRow[]>(() =>
  [...modules.value].sort((a, b) => String(a.name).localeCompare(String(b.name))),
)
const topModules = computed(() => sortedModules.value.slice(0, 8))

// ---------- cron mini list -------------------------------------------------

const cronStatusColor = (j: { last_status?: string | null; status?: string | null }) => {
  const s = j.last_status ?? j.status
  if (!s) return 'neutral'
  if (s === 'ok' || s === 'success') return 'success'
  if (s === 'running' || s === 'pending') return 'warning'
  return 'error'
}

const sortedCronJobs = computed(() =>
  [...cronJobs.value].sort((a, b) => String(a.name).localeCompare(String(b.name))),
)
const topCronJobs = computed(() => sortedCronJobs.value.slice(0, 6))

const triggeringCron = ref<Record<string, boolean>>({})
const cronError = ref<Record<string, string>>({})
async function onTriggerCron(name: string) {
  triggeringCron.value[name] = true
  delete cronError.value[name]
  try {
    await triggerCron(name)
  } catch (e) {
    cronError.value[name] = `Trigger failed: ${(e as Error).message ?? 'unknown error'}`
  } finally {
    triggeringCron.value[name] = false
  }
}

// ---------- recent activity tabs ------------------------------------------

const activityTab = ref<'stripe' | 'sms' | 'email'>('stripe')
const recentStripe = computed(() => stripeEvents.value.slice(0, 10))
const recentSms = computed(() => smsSends.value.slice(0, 10))
const recentEmails = computed(() => emailSends.value.slice(0, 10))

// ---------- platform health donut -----------------------------------------

const healthySegments = computed(() => {
  const healthyCron = totalCronCount.value - failingCronCount.value
  const healthyMod = moduleCount.value - failedModuleCount.value
  return [
    { label: 'Healthy modules', value: Math.max(0, healthyMod), color: 'var(--ui-primary)' },
    { label: 'Healthy cron jobs', value: Math.max(0, healthyCron), color: 'var(--ui-success)' },
    { label: 'System keys', value: totalKeyCount.value, color: 'var(--ui-warning)' },
  ]
})

const platformHealthSeries = computed(() => healthySegments.value.map(s => s.value))

const platformHealthOptions = computed<ApexOptions>(() => ({
  chart: { background: 'transparent' },
  colors: healthySegments.value.map(s => s.color),
  labels: healthySegments.value.map(s => s.label),
  legend: { show: false },
  plotOptions: {
    pie: {
      donut: {
        size: '72%',
        labels: {
          show: true,
          name: {
            show: true,
            color: 'var(--ui-text-dimmed)',
            fontSize: '11px',
            offsetY: 18,
          },
          total: {
            show: true,
            color: 'var(--ui-text-highlighted)',
            fontSize: '28px',
            fontWeight: '600',
            label: 'Tracked',
            formatter() {
              return String(
                healthySegments.value.reduce((s, x) => s + x.value, 0),
              )
            },
          },
          value: { show: false },
        },
      },
    },
  },
  stroke: { colors: ['var(--ui-bg)'], width: 4 },
}))
</script>

<template>
  <div class="space-y-8">
    <section class="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
      <div class="max-w-3xl">
        <h1 class="text-3xl font-semibold tracking-tight text-highlighted sm:text-[2.35rem]">
          Settings
        </h1>
        <p class="mt-3 max-w-2xl text-sm leading-7 text-muted sm:text-[15px]">
          System control for keys, integrations, cron jobs, and platform health. Sysadmin-only operational layer.
        </p>
      </div>

      <div class="flex flex-wrap gap-3">
        <UButton
          color="neutral"
          icon="i-lucide-key-round"
          label="API keys"
          size="sm"
          :to="versionPath('/settings/api-keys')"
          variant="ghost"
        />
        <UButton
          color="primary"
          icon="i-lucide-alarm-clock-check"
          label="Cron jobs"
          size="sm"
          :to="versionPath('/settings/cron-jobs')"
        />
      </div>
    </section>

    <!-- KPI grid -->
    <section class="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
      <UCard :class="dashboardCardClass">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              System keys
            </p>
            <p class="mt-4 text-4xl font-semibold tracking-tight text-highlighted">
              {{ totalKeyCount }}
            </p>
            <div class="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
              <span>{{ apiKeyCount }} api_keys.*</span>
              <span class="text-warning">rotation review</span>
            </div>
          </div>
          <UIcon class="mt-1 size-5 text-dimmed" name="i-lucide-key-round" />
        </div>
      </UCard>

      <UCard :class="dashboardCardClass">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Cron jobs
            </p>
            <p class="mt-4 text-4xl font-semibold tracking-tight text-highlighted">
              {{ totalCronCount }}
            </p>
            <div class="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
              <span>{{ totalCronCount - failingCronCount }} healthy</span>
              <span :class="failingCronCount > 0 ? 'text-error' : 'text-success'">
                {{ failingCronCount }} failing
              </span>
            </div>
          </div>
          <UIcon class="mt-1 size-5 text-dimmed" name="i-lucide-alarm-clock-check" />
        </div>
      </UCard>

      <UCard :class="dashboardCardClass">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Modules
            </p>
            <p class="mt-4 text-4xl font-semibold tracking-tight text-highlighted">
              {{ moduleCount }}
            </p>
            <div class="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
              <span>{{ moduleCount - failedModuleCount }} healthy</span>
              <span :class="failedModuleCount > 0 ? 'text-error' : 'text-success'">
                {{ failedModuleCount }} failed
              </span>
            </div>
          </div>
          <UIcon class="mt-1 size-5 text-dimmed" name="i-lucide-package-check" />
        </div>
      </UCard>

      <UCard :class="dashboardCardClass">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Database
            </p>
            <p class="mt-4 text-4xl font-semibold tracking-tight text-highlighted">
              {{ dbOk ? 'OK' : 'Down' }}
            </p>
            <div class="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
              <span>{{ health?.python_version ? `Python ${health.python_version}` : 'connectivity' }}</span>
              <span :class="dbOk ? 'text-success' : 'text-error'">
                {{ dbOk ? 'live' : 'check now' }}
              </span>
            </div>
          </div>
          <UIcon class="mt-1 size-5 text-dimmed" name="i-lucide-database" />
        </div>
      </UCard>
    </section>

    <!-- Health donut + integrations summary -->
    <section class="grid gap-6 xl:grid-cols-[minmax(0,0.88fr)_1.12fr]">
      <UCard :class="dashboardCardClass">
        <template #header>
          <div>
            <p class="text-lg font-semibold text-highlighted">
              Platform tracked items
            </p>
            <p class="mt-1 text-sm text-muted">
              Healthy modules, healthy cron jobs, and registered system keys.
            </p>
          </div>
        </template>

        <div class="h-56">
          <WorkspaceApexChart
            height="100%"
            :options="platformHealthOptions"
            :series="platformHealthSeries"
            type="donut"
          />
        </div>

        <div class="mt-5 grid gap-3 sm:grid-cols-2">
          <UButton
            color="neutral"
            icon="i-lucide-key-round"
            label="API keys"
            :to="versionPath('/settings/api-keys')"
            variant="soft"
          />
          <UButton
            color="primary"
            icon="i-lucide-cog"
            label="System logs"
            :to="versionPath('/settings/system-logs')"
          />
        </div>
      </UCard>

      <UCard :class="dashboardCardClass">
        <template #header>
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-lg font-semibold text-highlighted">
                Integration credentials
              </p>
              <p class="mt-1 text-sm text-muted">
                <code class="font-mono text-xs">api_keys.*</code> categories registered in <code class="font-mono text-xs">system_config</code>.
              </p>
            </div>
            <UButton
              color="neutral"
              icon="i-lucide-arrow-up-right"
              label="Open integrations"
              size="sm"
              :to="versionPath('/settings/integrations')"
              trailing
              variant="ghost"
            />
          </div>
        </template>

        <div v-if="integrationCategories.length" class="flex flex-wrap gap-2">
          <UBadge
            v-for="cat in integrationCategories"
            :key="cat"
            color="primary"
            variant="soft"
          >
            {{ cat }}
          </UBadge>
        </div>
        <p v-else class="text-sm text-muted">
          No integration credentials registered yet.
        </p>
      </UCard>
    </section>

    <!-- Cron + Modules -->
    <section class="grid gap-6 xl:grid-cols-[minmax(0,1.12fr)_0.88fr]">
      <UCard :class="dashboardCardClass">
        <template #header>
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-lg font-semibold text-highlighted">
                Cron jobs
              </p>
              <p class="mt-1 text-sm text-muted">
                Top {{ topCronJobs.length }} of {{ totalCronCount }} scheduled jobs.
              </p>
            </div>
            <UButton
              color="neutral"
              icon="i-lucide-arrow-up-right"
              label="Open jobs"
              size="sm"
              :to="versionPath('/settings/cron-jobs')"
              trailing
              variant="ghost"
            />
          </div>
        </template>

        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-default text-sm">
            <thead>
              <tr class="text-left text-xs uppercase tracking-[0.18em] text-dimmed">
                <th class="pb-3 pr-4 font-medium">Job</th>
                <th class="pb-3 pr-4 font-medium">Interval</th>
                <th class="pb-3 pr-4 font-medium">Last run</th>
                <th class="pb-3 pr-4 font-medium">Status</th>
                <th class="pb-3 font-medium" />
              </tr>
            </thead>
            <tbody class="divide-y divide-default/80">
              <tr
                v-for="job in topCronJobs"
                :key="String(job.name)"
              >
                <td class="py-4 pr-4 align-top">
                  <p class="font-mono text-xs font-semibold text-highlighted">
                    {{ job.name }}
                  </p>
                  <p v-if="job.description" class="mt-1 max-w-xl text-sm leading-6 text-muted">
                    {{ job.description }}
                  </p>
                </td>
                <td class="py-4 pr-4 align-top text-muted">
                  <template v-if="job.interval_seconds">
                    {{ job.interval_seconds }}s
                  </template>
                  <template v-else>
                    —
                  </template>
                </td>
                <td class="py-4 pr-4 align-top text-muted">
                  {{ job.last_run_at ?? '—' }}
                </td>
                <td class="py-4 pr-4 align-top">
                  <UBadge :color="cronStatusColor(job)" variant="soft">
                    {{ job.last_status ?? job.status ?? 'idle' }}
                  </UBadge>
                </td>
                <td class="py-4 align-top text-right">
                  <UButton
                    color="primary"
                    icon="i-lucide-play"
                    :label="triggeringCron[String(job.name)] ? 'Running…' : 'Run'"
                    :loading="triggeringCron[String(job.name)]"
                    size="xs"
                    variant="soft"
                    @click="onTriggerCron(String(job.name))"
                  />
                  <p
                    v-if="cronError[String(job.name)]"
                    class="mt-2 break-words text-xs leading-5 text-error"
                  >
                    {{ cronError[String(job.name)] }}
                  </p>
                </td>
              </tr>
              <tr v-if="!topCronJobs.length">
                <td class="py-3 text-sm text-muted" colspan="5">
                  No cron jobs registered.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </UCard>

      <UCard :class="dashboardCardClass">
        <template #header>
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-lg font-semibold text-highlighted">
                Modules
              </p>
              <p class="mt-1 text-sm text-muted">
                Top {{ topModules.length }} of {{ moduleCount }} installed.
              </p>
            </div>
            <UButton
              color="neutral"
              icon="i-lucide-arrow-up-right"
              label="System logs"
              size="sm"
              :to="versionPath('/settings/system-logs')"
              trailing
              variant="ghost"
            />
          </div>
        </template>

        <div class="space-y-3">
          <div
            v-for="mod in topModules"
            :key="String(mod.name)"
            class="rounded-[1.35rem] border border-default bg-default/82 p-4"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="font-mono text-xs font-semibold text-highlighted">
                  {{ mod.name }}
                </p>
                <p class="mt-1 text-xs text-muted">
                  {{ mod.version ?? '—' }}
                </p>
              </div>
              <UBadge :color="moduleStateColor(mod)" variant="soft">
                {{ mod.state ?? 'unknown' }}
              </UBadge>
            </div>
            <p v-if="mod.last_error" class="mt-3 text-xs leading-5 text-error">
              {{ mod.last_error }}
            </p>
          </div>
          <p v-if="!topModules.length" class="text-sm text-muted">
            No modules registered.
          </p>
        </div>
      </UCard>
    </section>

    <!-- Recent activity tabs -->
    <section>
      <UCard :class="dashboardCardClass">
        <template #header>
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p class="text-lg font-semibold text-highlighted">
                Recent activity
              </p>
              <p class="mt-1 text-sm text-muted">
                Latest 10 entries per channel.
              </p>
            </div>
            <div class="flex flex-wrap gap-2">
              <UButton
                :color="activityTab === 'stripe' ? 'primary' : 'neutral'"
                :variant="activityTab === 'stripe' ? 'soft' : 'ghost'"
                label="Stripe"
                size="sm"
                @click="activityTab = 'stripe'"
              />
              <UButton
                :color="activityTab === 'sms' ? 'primary' : 'neutral'"
                :variant="activityTab === 'sms' ? 'soft' : 'ghost'"
                label="SMS"
                size="sm"
                @click="activityTab = 'sms'"
              />
              <UButton
                :color="activityTab === 'email' ? 'primary' : 'neutral'"
                :variant="activityTab === 'email' ? 'soft' : 'ghost'"
                label="Email"
                size="sm"
                @click="activityTab = 'email'"
              />
            </div>
          </div>
        </template>

        <div v-if="activityTab === 'stripe'" class="space-y-2">
          <div
            v-for="evt in recentStripe"
            :key="String(evt.id)"
            class="flex flex-col gap-1 border-b border-default/40 py-2 last:border-0"
          >
            <span class="font-mono text-xs text-highlighted">
              {{ evt.type ?? '—' }}
            </span>
            <span class="text-xs text-muted">
              {{ evt.status ?? '' }}
              <template v-if="evt.created_at"> · {{ evt.created_at }}</template>
            </span>
          </div>
          <p v-if="!recentStripe.length" class="text-sm text-muted">
            No recent Stripe events.
          </p>
        </div>

        <div v-else-if="activityTab === 'sms'" class="space-y-2">
          <div
            v-for="sms in recentSms"
            :key="String(sms.id ?? `${sms.to}-${sms.status}`)"
            class="flex flex-col gap-1 border-b border-default/40 py-2 last:border-0"
          >
            <span class="font-mono text-xs text-highlighted">
              {{ sms.to ?? '—' }}
            </span>
            <span class="break-words text-xs text-muted">
              {{ sms.body ?? '' }}
            </span>
            <span class="text-xs text-dimmed">
              {{ sms.status ?? '' }}
            </span>
          </div>
          <p v-if="!recentSms.length" class="text-sm text-muted">
            No recent SMS sends.
          </p>
        </div>

        <div v-else class="space-y-2">
          <div
            v-for="em in recentEmails"
            :key="String(em.id ?? `${em.to}-${em.subject}`)"
            class="flex flex-col gap-1 border-b border-default/40 py-2 last:border-0"
          >
            <span class="font-mono text-xs text-highlighted">
              {{ em.to ?? '—' }}
            </span>
            <span class="break-words text-xs text-muted">
              {{ em.subject ?? '' }}
            </span>
            <span class="text-xs text-dimmed">
              {{ em.status ?? '' }}
            </span>
          </div>
          <p v-if="!recentEmails.length" class="text-sm text-muted">
            No recent email sends.
          </p>
        </div>
      </UCard>
    </section>

    <!-- TODO Phase 2.x: backend backups + roles modules; restore drill scheduler; AI policy summary;
         org member roster (none of these have endpoints yet) -->
  </div>
</template>
