<script setup lang="ts">
definePageMeta({ layout: 'v1-settings' })
import { computed, ref } from 'vue'

const ws = useSettingsWorkspace()
await ws.load()
const {
  modules,
  health,
  stripeEvents,
  smsSends,
  emailSends,
  failedModuleCount,
} = ws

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

const tab = ref<'stripe' | 'sms' | 'email'>('stripe')

const recentStripe = computed(() => stripeEvents.value.slice(0, 25))
const recentSms = computed(() => smsSends.value.slice(0, 25))
const recentEmails = computed(() => emailSends.value.slice(0, 25))

const dbOk = computed(() => Boolean(health.value?.db_ok))
const moduleCount = computed(() => Number(health.value?.module_count ?? modules.value.length))
const failedModules = computed<string[]>(() => {
  const list = health.value?.failed_modules
  return Array.isArray(list) ? list : []
})
const pythonVersion = computed(() => String(health.value?.python_version ?? ''))
</script>

<template>
  <div class="space-y-6">
    <UCard
      class="border bg-elevated/80 shadow-sm"
      :class="dbOk && failedModuleCount === 0 ? 'border-success/40' : 'border-error/40'"
    >
      <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p class="text-xs uppercase tracking-[0.2em] text-muted">
            System health
          </p>
          <p class="mt-1 text-lg font-semibold text-highlighted">
            <template v-if="dbOk && failedModuleCount === 0">
              All green
            </template>
            <template v-else-if="!dbOk">
              Database not OK
            </template>
            <template v-else>
              {{ failedModuleCount }} failed module{{ failedModuleCount === 1 ? '' : 's' }}
            </template>
          </p>
          <p v-if="pythonVersion" class="mt-2 text-xs uppercase tracking-[0.18em] text-dimmed">
            Python {{ pythonVersion }}
          </p>
        </div>

        <div class="flex flex-wrap gap-3">
          <UBadge :color="dbOk ? 'success' : 'error'" variant="soft">
            DB · {{ dbOk ? 'ok' : 'down' }}
          </UBadge>
          <UBadge color="neutral" variant="soft">
            {{ moduleCount }} module{{ moduleCount === 1 ? '' : 's' }}
          </UBadge>
          <UBadge :color="failedModuleCount > 0 ? 'error' : 'success'" variant="soft">
            {{ failedModuleCount }} failed
          </UBadge>
        </div>
      </div>

      <div v-if="failedModules.length" class="mt-4 flex flex-wrap gap-2">
        <UBadge
          v-for="m in failedModules"
          :key="m"
          color="error"
          variant="soft"
        >
          {{ m }}
        </UBadge>
      </div>
    </UCard>

    <UCard class="border border-default bg-elevated/80 shadow-sm">
      <template #header>
        <div>
          <p class="text-lg font-semibold text-highlighted">
            Modules
          </p>
          <p class="mt-1 text-sm text-muted">
            Installed module registry — version, state, last error.
          </p>
        </div>
      </template>

      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-default text-left text-xs uppercase tracking-[0.18em] text-dimmed">
              <th class="py-2 pr-3">
                Name
              </th>
              <th class="py-2 pr-3">
                Version
              </th>
              <th class="py-2 pr-3">
                State
              </th>
              <th class="py-2 pr-3">
                Last error
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="mod in sortedModules"
              :key="String(mod.name)"
              class="border-b border-default/40 align-top"
            >
              <td class="py-2 pr-3 font-mono text-xs text-highlighted">
                {{ mod.name }}
              </td>
              <td class="py-2 pr-3 font-mono text-xs text-muted">
                {{ mod.version ?? '—' }}
              </td>
              <td class="py-2 pr-3">
                <UBadge :color="moduleStateColor(mod)" variant="soft">
                  {{ mod.state ?? 'unknown' }}
                </UBadge>
              </td>
              <td class="py-2 pr-3 text-xs leading-5 text-error">
                {{ mod.last_error ?? '' }}
              </td>
            </tr>
            <tr v-if="!sortedModules.length">
              <td class="py-3 text-sm text-muted" colspan="4">
                No modules registered.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </UCard>

    <UCard class="border border-default bg-elevated/80 shadow-sm">
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p class="text-lg font-semibold text-highlighted">
              Recent activity
            </p>
            <p class="mt-1 text-sm text-muted">
              Latest 25 entries per channel.
            </p>
          </div>
          <div class="flex flex-wrap gap-2">
            <UButton
              :color="tab === 'stripe' ? 'primary' : 'neutral'"
              :variant="tab === 'stripe' ? 'soft' : 'ghost'"
              label="Stripe"
              size="sm"
              @click="tab = 'stripe'"
            />
            <UButton
              :color="tab === 'sms' ? 'primary' : 'neutral'"
              :variant="tab === 'sms' ? 'soft' : 'ghost'"
              label="SMS"
              size="sm"
              @click="tab = 'sms'"
            />
            <UButton
              :color="tab === 'email' ? 'primary' : 'neutral'"
              :variant="tab === 'email' ? 'soft' : 'ghost'"
              label="Email"
              size="sm"
              @click="tab = 'email'"
            />
          </div>
        </div>
      </template>

      <div v-if="tab === 'stripe'" class="space-y-2">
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

      <div v-else-if="tab === 'sms'" class="space-y-2">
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

    <!-- TODO Phase 2.x: unified system log feed when backend ships /api/admin/audit
         (currently only per-channel send logs + module registry are exposed) -->
  </div>
</template>
