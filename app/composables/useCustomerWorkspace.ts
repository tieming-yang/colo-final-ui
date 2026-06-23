import { ref, computed } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useApiFetch } from '~/composables/useApiFetch'

interface Server { id: string; make_model: string; status: string; [k: string]: unknown }
interface Order { id: string; plan_id?: string; status: string; [k: string]: unknown }
interface Invoice { id: string; amount_cents: number; status: string; [k: string]: unknown }
interface Ticket { id: string; subject: string; status: string; [k: string]: unknown }
interface IP { id: string; address: string; [k: string]: unknown }

interface DashboardPayload {
  servers:  { total: number; up: number; items: Server[] }
  invoices: { items: Invoice[]; next_due: { id: string; amount_cents: number; due_at: string; days_until: number | null } | null }
  tickets:  { items: Ticket[] }
  [k: string]: unknown
}

interface AuditRow {
  source:           'audit_log' | 'consent_change' | 'stop_event' | string
  ts:               string | null
  row_id:           string
  actor_type:       string | null
  actor_descriptor: string | null
  action:           string
  result:           string | null
  consent_scope_used: string | null
  args:             Record<string, unknown>
  failure_signature_id: string | null
  failure_context?: Record<string, unknown>
  [k: string]:      unknown
}

interface Workspace {
  account:       { id: string; email: string; name: string; company?: string | null } | null
  dashboard:     DashboardPayload | null
  orders:        Order[]
  ips:           IP[]
  taxCerts:      { id: string; verified: boolean }[]
  notifications: Record<string, unknown> | null
  audit:         AuditRow[]
}

const _workspace = ref<Workspace>({
  account: null, dashboard: null, orders: [], ips: [], taxCerts: [], notifications: null, audit: [],
})

const _currencyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function useCustomerWorkspace() {
  const auth = useAuthStore()
  const { apiFetch } = useApiFetch()

  async function load() {
    // Helper: log + return fallback. Don't silently swallow — a 500 from any of
    // these endpoints would otherwise render an empty workspace with no signal.
    function _warn<T>(url: string, fallback: T) {
      return (err: unknown) => {
        // eslint-disable-next-line no-console
        console.warn(`[useCustomerWorkspace] ${url} failed:`, err)
        return fallback
      }
    }
    const [dash, orders, ips, taxCerts, notifs, audit] = await Promise.all([
      apiFetch<DashboardPayload>('/api/me/dashboard').catch(_warn('/api/me/dashboard', null)),
      apiFetch<Order[]>('/api/orders').catch(_warn('/api/orders', [] as Order[])),
      apiFetch<IP[]>('/api/me/ips').catch(_warn('/api/me/ips', [] as IP[])),
      apiFetch<{ id: string; verified: boolean }[]>('/api/me/tax-certs')
        .catch(_warn('/api/me/tax-certs', [] as { id: string; verified: boolean }[])),
      apiFetch<Record<string, unknown>>('/api/me/notifications')
        .catch(_warn('/api/me/notifications', null)),
      // Backend returns { rows: AuditRow[] }, not a flat array — unwrap here.
      apiFetch<{ rows: AuditRow[] }>('/api/customer/audit/me')
        .catch(_warn('/api/customer/audit/me', { rows: [] as AuditRow[] })),
    ])
    _workspace.value = {
      account:       auth.user as Workspace['account'],
      dashboard:     dash,
      orders:        orders ?? [],
      ips:           ips ?? [],
      taxCerts:      taxCerts ?? [],
      notifications: notifs,
      audit:         audit?.rows ?? [],
    }
  }

  const services = computed(() => _workspace.value.dashboard?.servers?.items ?? [])
  const tickets  = computed(() => _workspace.value.dashboard?.tickets?.items ?? [])
  const invoices = computed(() => _workspace.value.dashboard?.invoices?.items ?? [])
  const orders   = computed(() => _workspace.value.orders)
  const ips      = computed(() => _workspace.value.ips)
  const audit    = computed(() => _workspace.value.audit)

  const company = computed(() =>
    _workspace.value.account?.company ?? _workspace.value.account?.email ?? '')
  const memberName = computed(() => _workspace.value.account?.name ?? '')

  const activeService    = computed(() => services.value[0] ?? null)
  const currentOrder     = computed(() => orders.value[0] ?? null)
  const latestInvoice    = computed(() => invoices.value[0] ?? null)
  const openTickets      = computed(() => tickets.value.filter(t => t.status !== 'resolved'))
  const openTicketCount  = computed(() => openTickets.value.length)

  function getServiceById(id: string) { return services.value.find(s => s.id === id) ?? null }
  function getOrderById(id: string)   { return orders.value.find(o => o.id === id) ?? null }
  function getTicketById(id: string)  { return tickets.value.find(t => t.id === id) ?? null }
  function getInvoiceById(id: string) { return invoices.value.find(i => i.id === id) ?? null }

  /**
   * Format an INTEGER CENTS value as USD currency.
   * Backend convention is cents everywhere; pages migrating from the mock
   * formatCurrency(dollars) must convert their call-sites to pass cents.
   */
  function formatCurrency(cents: number) {
    return _currencyFormatter.format(cents / 100)
  }

  return {
    workspace:        _workspace,
    account:          computed(() => _workspace.value.account),
    company,
    memberName,
    services,
    orders,
    invoices,
    tickets,
    ips,
    audit,
    activeService,
    currentOrder,
    latestInvoice,
    openTickets,
    openTicketCount,
    load,
    getServiceById,
    getOrderById,
    getTicketById,
    getInvoiceById,
    formatCurrency,
  }
}
