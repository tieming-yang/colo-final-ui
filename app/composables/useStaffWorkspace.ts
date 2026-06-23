import { ref, computed } from 'vue'
import type { ProductRow } from '~/types/catalog'
import type { InventoryRow } from '~/types/inventory'
import { useApiFetch } from '~/composables/useApiFetch'

interface Customer { id: string; email: string; name: string; [k: string]: unknown }
interface AdminServer { id: string; make_model: string; [k: string]: unknown }
interface AdminOrder { id: string; plan_id: string; status: string; [k: string]: unknown }
interface AdminTicket { id: string; subject: string; status?: string; [k: string]: unknown }
interface AdminInvoice { id: string; amount_cents: number; [k: string]: unknown }
interface AdminRack { id: string; name?: string; datacenter_id?: string; [k: string]: unknown }
interface AdminIp { id: string; ip_address?: string; status?: string; customer_id?: string | null; [k: string]: unknown }
interface AdminSlaEvent {
  id: number
  event_type: string
  scope?: string | null
  started_at: string | null
  ended_at: string | null
  duration_minutes: number | null
  maintenance: boolean
  cause: string
  notes: string
  [k: string]: unknown
}
interface AdminRefund {
  id?: string
  invoice_id?: string
  amount_cents?: number
  status?: string
  [k: string]: unknown
}

interface StaffWorkspace {
  customers: Customer[]
  servers: AdminServer[]
  orders: AdminOrder[]
  tickets: AdminTicket[]
  invoices: AdminInvoice[]
  products: ProductRow[]
  inventory: InventoryRow[]
  racks: AdminRack[]
  ips: AdminIp[]
  slaEvents: AdminSlaEvent[]
  refunds: AdminRefund[]
}

const _emptyWorkspace = (): StaffWorkspace => ({
  customers: [], servers: [], orders: [], tickets: [], invoices: [],
  products: [], inventory: [], racks: [], ips: [], slaEvents: [], refunds: [],
})

// Module-scope: shared across all callers, persists between navigations
const _workspace = ref<StaffWorkspace>(_emptyWorkspace())

const _currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

export function useStaffWorkspace() {
  const workspace = _workspace
  const { apiFetch } = useApiFetch()

  async function load() {
    // Helper: log + return fallback. Don't silently swallow — a 500 from any
    // of these endpoints would otherwise render an empty admin panel with no
    // signal.
    function _warn<T>(url: string, fallback: T) {
      return (err: unknown) => {
        // eslint-disable-next-line no-console
        console.warn(`[useStaffWorkspace] ${url} failed:`, err)
        return fallback
      }
    }
    const [
      customers, servers, orders, tickets, invoices, products, inventory,
      racksResp, ipsResp, slaResp, refundsResp,
    ] = await Promise.all([
      apiFetch<Customer[]>('/api/admin/customers').catch(_warn('/api/admin/customers', [] as Customer[])),
      apiFetch<AdminServer[]>('/api/admin/servers').catch(_warn('/api/admin/servers', [] as AdminServer[])),
      apiFetch<AdminOrder[]>('/api/admin/orders').catch(_warn('/api/admin/orders', [] as AdminOrder[])),
      apiFetch<AdminTicket[]>('/api/admin/tickets').catch(_warn('/api/admin/tickets', [] as AdminTicket[])),
      apiFetch<AdminInvoice[]>('/api/admin/invoices').catch(_warn('/api/admin/invoices', [] as AdminInvoice[])),
      apiFetch<ProductRow[]>('/api/admin/products').catch(_warn('/api/admin/products', [] as ProductRow[])),
      apiFetch<InventoryRow[]>('/api/admin/inventory').catch(_warn('/api/admin/inventory', [] as InventoryRow[])),
      // Wrapped responses — backend returns { racks/ips/events/refunds, count }.
      apiFetch<{ racks: AdminRack[]; count: number }>('/api/admin/infrastructure/racks')
        .catch(_warn('/api/admin/infrastructure/racks', { racks: [] as AdminRack[], count: 0 })),
      apiFetch<{ ips: AdminIp[]; count: number }>('/api/admin/infrastructure/ips')
        .catch(_warn('/api/admin/infrastructure/ips', { ips: [] as AdminIp[], count: 0 })),
      apiFetch<{ events: AdminSlaEvent[]; count: number }>('/api/admin/sla-events')
        .catch(_warn('/api/admin/sla-events', { events: [] as AdminSlaEvent[], count: 0 })),
      apiFetch<{ refunds: AdminRefund[]; count: number }>('/api/admin/billing/refunds')
        .catch(_warn('/api/admin/billing/refunds', { refunds: [] as AdminRefund[], count: 0 })),
    ])
    _workspace.value = {
      customers,
      servers,
      orders,
      tickets,
      invoices,
      products,
      inventory,
      racks:     racksResp?.racks ?? [],
      ips:       ipsResp?.ips ?? [],
      slaEvents: slaResp?.events ?? [],
      refunds:   refundsResp?.refunds ?? [],
    }
  }

  // Targeted refresh — single endpoint, used by Catalog page
  async function loadProducts() {
    _workspace.value.products = await apiFetch<ProductRow[]>('/api/admin/products')
  }

  // Targeted refresh — single endpoint, used by Inventory page
  async function loadInventory() {
    _workspace.value.inventory = await apiFetch<InventoryRow[]>('/api/admin/inventory')
  }

  // Targeted refresh — racks/IPs/SLA/refunds (called by their respective pages
  // after a mutating action)
  async function loadRacks() {
    const r = await apiFetch<{ racks: AdminRack[]; count: number }>('/api/admin/infrastructure/racks')
    _workspace.value.racks = r?.racks ?? []
  }
  async function loadIps() {
    const r = await apiFetch<{ ips: AdminIp[]; count: number }>('/api/admin/infrastructure/ips')
    _workspace.value.ips = r?.ips ?? []
  }
  async function loadSlaEvents() {
    const r = await apiFetch<{ events: AdminSlaEvent[]; count: number }>('/api/admin/sla-events')
    _workspace.value.slaEvents = r?.events ?? []
  }
  async function loadRefunds() {
    const r = await apiFetch<{ refunds: AdminRefund[]; count: number }>('/api/admin/billing/refunds')
    _workspace.value.refunds = r?.refunds ?? []
  }

  const pendingOrderCount = computed(() =>
    workspace.value.orders.filter(o => o.status === 'pending').length
  )
  // FIX: also exclude rented BMs (was just status check, missing customer_id)
  const availableBmCount = computed(() =>
    workspace.value.inventory.filter(i => i.status === 'in_service' && i.customer_id === null).length
  )
  const openTicketCount = computed(() =>
    workspace.value.tickets.filter(t => t.status !== 'resolved' && t.status !== 'closed').length
  )
  const openSlaEventCount = computed(() =>
    workspace.value.slaEvents.filter(e => e.ended_at === null).length
  )

  // Convenience accessors (per-page slices of the cached workspace).
  const customers  = computed(() => workspace.value.customers)
  const servers    = computed(() => workspace.value.servers)
  const orders     = computed(() => workspace.value.orders)
  const tickets    = computed(() => workspace.value.tickets)
  const invoices   = computed(() => workspace.value.invoices)
  const products   = computed(() => workspace.value.products)
  const inventory  = computed(() => workspace.value.inventory)
  const racks      = computed(() => workspace.value.racks)
  const ips        = computed(() => workspace.value.ips)
  const slaEvents  = computed(() => workspace.value.slaEvents)
  const refunds    = computed(() => workspace.value.refunds)

  function getCustomerById(id: string) {
    return workspace.value.customers.find(c => c.id === id) ?? null
  }
  function getServerById(id: string) {
    return workspace.value.servers.find(s => s.id === id) ?? null
  }
  function getOrderById(id: string) {
    return workspace.value.orders.find(o => o.id === id) ?? null
  }
  function getProductBySku(sku: string) {
    return workspace.value.products.find(p => p.sku === sku) ?? null
  }
  function getBmById(id: string) {
    return workspace.value.inventory.find(b => b.id === id) ?? null
  }
  function getRackById(id: string) {
    return workspace.value.racks.find(r => r.id === id) ?? null
  }
  function getIpById(id: string) {
    return workspace.value.ips.find(i => i.id === id) ?? null
  }
  function getInvoiceById(id: string) {
    return workspace.value.invoices.find(i => i.id === id) ?? null
  }
  function getTicketById(id: string) {
    return workspace.value.tickets.find(t => t.id === id) ?? null
  }

  /**
   * Format an INTEGER CENTS value as USD currency.
   * Backend convention is cents everywhere; pages migrating from the staff
   * mock formatCurrency(dollars) must convert their call-sites to pass cents.
   */
  function formatCurrency(cents: number) {
    return _currencyFormatter.format(cents / 100)
  }

  return {
    workspace,
    // counters
    pendingOrderCount,
    availableBmCount,
    openTicketCount,
    openSlaEventCount,
    // slice accessors
    customers,
    servers,
    orders,
    tickets,
    invoices,
    products,
    inventory,
    racks,
    ips,
    slaEvents,
    refunds,
    // loaders
    load,
    loadProducts,
    loadInventory,
    loadRacks,
    loadIps,
    loadSlaEvents,
    loadRefunds,
    // by-id getters
    getCustomerById,
    getServerById,
    getOrderById,
    getProductBySku,
    getBmById,
    getRackById,
    getIpById,
    getInvoiceById,
    getTicketById,
    // formatters
    formatCurrency,
  }
}
