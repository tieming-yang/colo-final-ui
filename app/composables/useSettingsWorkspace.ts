import { ref, computed } from 'vue'
import { useApiFetch } from '~/composables/useApiFetch'

// ---------- types -----------------------------------------------------------

interface SystemKey {
  category:    string
  key:         string
  value:       unknown
  value_type?: string
  updated_at?: string | null
  [k: string]: unknown
}

interface CronJob {
  name:              string
  interval_seconds?: number
  description?:      string
  enabled?:          boolean
  last_run_at?:      string | null
  last_status?:      string | null
  last_error?:       string | null
  created_at?:       string | null
  updated_at?:       string | null
  // some legacy callsites expect a generic `status` field
  status?:           string | null
  [k: string]:       unknown
}

interface SmsSend {
  id?:         string
  to?:         string
  body?:       string
  status?:     string
  [k: string]: unknown
}

interface EmailSend {
  id?:         string
  to?:         string
  subject?:    string
  status?:     string
  [k: string]: unknown
}

interface ModuleRow {
  name:           string
  version?:       string
  state?:         string
  installed_at?:  string | null
  last_upgraded?: string | null
  last_error?:    string | null
  [k: string]:    unknown
}

interface HealthSnapshot {
  db_ok?:          boolean
  module_count?:   number
  failed_modules?: string[]
  python_version?: string
  [k: string]:     unknown
}

interface StripeEvent {
  id?:         string
  type?:       string
  status?:     string
  created_at?: string
  [k: string]: unknown
}

interface SettingsWorkspace {
  systemKeys:   SystemKey[]
  cronJobs:     CronJob[]
  smsSends:     SmsSend[]
  emailSends:   EmailSend[]
  modules:      ModuleRow[]
  health:       HealthSnapshot | null
  stripeEvents: StripeEvent[]
}

// ---------- shared module-scope state --------------------------------------

const _emptyWorkspace = (): SettingsWorkspace => ({
  systemKeys:   [],
  cronJobs:     [],
  smsSends:     [],
  emailSends:   [],
  modules:      [],
  health:       null,
  stripeEvents: [],
})

const _workspace = ref<SettingsWorkspace>(_emptyWorkspace())

const _currencyFormatter = new Intl.NumberFormat('en-US', {
  style:    'currency',
  currency: 'USD',
})

// ---------- composable ------------------------------------------------------

export function useSettingsWorkspace() {
  const workspace = _workspace
  const { apiFetch } = useApiFetch()

  function _warn<T>(url: string, fallback: T) {
    return (err: unknown) => {
      // eslint-disable-next-line no-console
      console.warn(`[useSettingsWorkspace] ${url} failed:`, err)
      return fallback
    }
  }

  async function load() {
    const [
      systemKeys, cronsResp, smsResp, emailsResp, modules, health, stripeResp,
    ] = await Promise.all([
      apiFetch<SystemKey[]>('/api/system/keys')
        .catch(_warn('/api/system/keys', [] as SystemKey[])),
      apiFetch<{ jobs: CronJob[]; count: number }>('/api/admin/crons')
        .catch(_warn('/api/admin/crons', { jobs: [] as CronJob[], count: 0 })),
      apiFetch<{ sends: SmsSend[]; count: number }>('/api/admin/sms')
        .catch(_warn('/api/admin/sms', { sends: [] as SmsSend[], count: 0 })),
      apiFetch<{ sends: EmailSend[]; count: number }>('/api/admin/emails')
        .catch(_warn('/api/admin/emails', { sends: [] as EmailSend[], count: 0 })),
      apiFetch<ModuleRow[]>('/api/system/modules')
        .catch(_warn('/api/system/modules', [] as ModuleRow[])),
      apiFetch<HealthSnapshot>('/api/system/health')
        .catch(_warn('/api/system/health', null as HealthSnapshot | null)),
      apiFetch<{ events: StripeEvent[]; count: number }>('/api/admin/stripe-events')
        .catch(_warn('/api/admin/stripe-events', { events: [] as StripeEvent[], count: 0 })),
    ])

    _workspace.value = {
      systemKeys:   systemKeys   ?? [],
      cronJobs:     cronsResp?.jobs    ?? [],
      smsSends:     smsResp?.sends     ?? [],
      emailSends:   emailsResp?.sends  ?? [],
      modules:      modules     ?? [],
      health,
      stripeEvents: stripeResp?.events ?? [],
    }
  }

  // Targeted refresh helpers — used by pages after a mutating action.
  async function loadSystemKeys() {
    _workspace.value.systemKeys =
      await apiFetch<SystemKey[]>('/api/system/keys')
  }
  async function loadCronJobs() {
    const r = await apiFetch<{ jobs: CronJob[]; count: number }>('/api/admin/crons')
    _workspace.value.cronJobs = r?.jobs ?? []
  }
  async function loadStripeEvents() {
    const r = await apiFetch<{ events: StripeEvent[]; count: number }>('/api/admin/stripe-events')
    _workspace.value.stripeEvents = r?.events ?? []
  }
  async function loadModules() {
    _workspace.value.modules =
      await apiFetch<ModuleRow[]>('/api/system/modules')
  }
  async function loadHealth() {
    _workspace.value.health =
      await apiFetch<HealthSnapshot>('/api/system/health')
  }

  // Slice accessors
  const systemKeys   = computed(() => workspace.value.systemKeys)
  const cronJobs     = computed(() => workspace.value.cronJobs)
  const smsSends     = computed(() => workspace.value.smsSends)
  const emailSends   = computed(() => workspace.value.emailSends)
  const modules      = computed(() => workspace.value.modules)
  const health       = computed(() => workspace.value.health)
  const stripeEvents = computed(() => workspace.value.stripeEvents)

  // Aggregate counters
  const failingCronCount = computed(() =>
    workspace.value.cronJobs.filter((j) => {
      const status = j.last_status ?? j.status
      // Only count as failing if status is set AND clearly not-ok.
      if (!status) return false
      return status !== 'ok' && status !== 'success'
    }).length,
  )

  const failedModuleCount = computed(() =>
    workspace.value.modules.filter(m => m.state === 'failed').length,
  )

  const stripeEventErrorCount = computed(() =>
    workspace.value.stripeEvents.filter(e => e.status === 'error' || e.status === 'failed').length,
  )

  // Mutating helpers
  async function setSystemKey(category: string, key: string, value: unknown,
                              valueType: string = 'string') {
    await apiFetch(
      `/api/system/keys/${encodeURIComponent(category)}/${encodeURIComponent(key)}`,
      {
        method: 'PUT',
        body:   { value, value_type: valueType },
      },
    )
    await loadSystemKeys()
  }

  async function deleteSystemKey(category: string, key: string) {
    await apiFetch(
      `/api/system/keys/${encodeURIComponent(category)}/${encodeURIComponent(key)}`,
      { method: 'DELETE' },
    )
    await loadSystemKeys()
  }

  async function triggerCron(name: string) {
    await apiFetch(
      `/api/admin/crons/${encodeURIComponent(name)}/trigger`,
      { method: 'POST' },
    )
    await loadCronJobs()
  }

  function formatCurrency(cents: number) {
    return _currencyFormatter.format((cents ?? 0) / 100)
  }

  // Shared "is this a secret" predicate used by api-keys / security / integrations / index.
  // System convention: anything under `api_keys.*` is sensitive (vendor tokens, client secrets).
  function isSensitiveCategory(category: unknown): boolean {
    return String(category ?? '').startsWith('api_keys')
  }

  return {
    workspace,
    // slice accessors
    systemKeys,
    cronJobs,
    smsSends,
    emailSends,
    modules,
    health,
    stripeEvents,
    // counters
    failingCronCount,
    failedModuleCount,
    stripeEventErrorCount,
    // loaders
    load,
    loadSystemKeys,
    loadCronJobs,
    loadStripeEvents,
    loadModules,
    loadHealth,
    // mutators
    setSystemKey,
    deleteSystemKey,
    triggerCron,
    // formatters / predicates
    formatCurrency,
    isSensitiveCategory,
  }
}
