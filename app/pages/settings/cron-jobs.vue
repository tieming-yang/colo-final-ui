<script setup lang="ts">
definePageMeta({ layout: 'v1-settings' })
import { computed } from 'vue'

const ws = useSettingsWorkspace()
await ws.load()
const { cronJobs, failingCronCount, triggerCron } = ws

type CronRow = (typeof cronJobs.value)[number]

function statusColor(row: CronRow): 'success' | 'error' | 'warning' | 'neutral' {
  const status = (row.last_status ?? row.status) as string | null | undefined
  if (!status) return 'neutral'
  if (status === 'ok' || status === 'success') return 'success'
  if (status === 'error' || status === 'failed') return 'error'
  return 'warning'
}

function statusLabel(row: CronRow): string {
  return String(row.last_status ?? row.status ?? 'unknown')
}

function intervalLabel(row: CronRow): string {
  const s = row.interval_seconds
  if (typeof s !== 'number' || s <= 0) return '—'
  if (s % 86400 === 0) return `Every ${s / 86400}d`
  if (s % 3600 === 0) return `Every ${s / 3600}h`
  if (s % 60 === 0) return `Every ${s / 60}m`
  return `${s}s`
}

const triggering = ref<Record<string, boolean>>({})
const triggerError = ref<Record<string, string>>({})
async function runNow(row: CronRow) {
  const name = String(row.name)
  triggering.value[name] = true
  delete triggerError.value[name]
  try {
    await triggerCron(name)
  } catch (e) {
    triggerError.value[name] = `Trigger failed: ${(e as Error).message ?? 'unknown error'}`
  } finally {
    triggering.value[name] = false
  }
}

const sortedJobs = computed<CronRow[]>(() =>
  [...cronJobs.value].sort((a, b) => String(a.name).localeCompare(String(b.name))),
)
</script>

<template>
  <div class="space-y-4">
    <UCard class="border border-default bg-elevated/80 shadow-sm">
      <div class="flex items-center justify-between gap-3">
        <div>
          <p class="text-xs uppercase tracking-[0.2em] text-muted">
            Failing crons
          </p>
          <p class="mt-1 text-2xl font-semibold text-highlighted">
            {{ failingCronCount }}
          </p>
        </div>
        <UBadge
          :color="failingCronCount > 0 ? 'error' : 'success'"
          variant="soft"
        >
          {{ cronJobs.length }} total
        </UBadge>
      </div>
    </UCard>

    <UCard
      v-for="job in sortedJobs"
      :key="job.name"
      class="border border-default bg-elevated/80 shadow-sm"
    >
      <div class="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div class="min-w-0">
          <p class="text-xs uppercase tracking-[0.2em] text-muted">
            {{ intervalLabel(job) }}
          </p>
          <h1 class="mt-2 text-xl font-semibold text-highlighted">
            {{ job.name }}
          </h1>
          <p v-if="job.description" class="mt-2 text-sm leading-6 text-muted">
            {{ job.description }}
          </p>
          <p class="mt-2 text-xs uppercase tracking-[0.18em] text-dimmed">
            {{ job.enabled === false ? 'Disabled' : 'Enabled' }}
            <template v-if="job.last_run_at">
              · Last run {{ job.last_run_at }}
            </template>
          </p>
          <p
            v-if="job.last_error"
            class="mt-2 break-words text-xs leading-5 text-error"
          >
            {{ job.last_error }}
          </p>
          <p
            v-if="triggerError[String(job.name)]"
            class="mt-2 break-words text-xs leading-5 text-error"
          >
            {{ triggerError[String(job.name)] }}
          </p>
          <!-- TODO Phase 2.x: owner / schedule expression when backend ships per-cron metadata -->
        </div>

        <div class="flex flex-wrap gap-2">
          <UBadge :color="statusColor(job)" variant="soft">
            {{ statusLabel(job) }}
          </UBadge>
          <UButton
            color="primary"
            icon="i-lucide-play"
            label="Run now"
            :loading="triggering[String(job.name)]"
            size="sm"
            variant="soft"
            @click="runNow(job)"
          />
        </div>
      </div>
    </UCard>

    <UCard v-if="!sortedJobs.length" class="border border-default bg-elevated/80 shadow-sm">
      <p class="text-sm text-muted">
        No cron jobs registered.
      </p>
    </UCard>
  </div>
</template>
