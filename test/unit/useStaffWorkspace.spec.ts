import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useStaffWorkspace } from '~/composables/useStaffWorkspace'
import { useAuthStore } from '~/stores/auth'

const mockFetch = vi.fn()
vi.stubGlobal('$fetch', mockFetch)

describe('useStaffWorkspace', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    mockFetch.mockReset()
    const auth = useAuthStore()
    auth.setUser({ id: 'a1', email: 'op@x.y', name: 'Op', role: 'technician' })
    // Reset module-scope state — useStaffWorkspace uses module-scope refs
    const { workspace } = useStaffWorkspace()
    workspace.value = {
      customers: [], servers: [], orders: [], tickets: [], invoices: [],
      products: [], inventory: [], racks: [], ips: [], slaEvents: [], refunds: [],
    }
  })

  it('load() fetches every admin endpoint in parallel', async () => {
    mockFetch
      .mockResolvedValueOnce([{ id: 'c1', email: 'a@b.c', name: 'A' }])
      .mockResolvedValueOnce([{ id: 's1', make_model: 'R640' }])
      .mockResolvedValueOnce([{ id: 'o1', plan_id: 'p', status: 'pending' }])
      .mockResolvedValueOnce([{ id: 't1', subject: 'help' }])
      .mockResolvedValueOnce([{ id: 'i1', amount_cents: 1499 }])
      .mockResolvedValueOnce([{ sku: 'tier-watch', kind: 'tier', monthly_cents: 499 }])
      .mockResolvedValueOnce([])
      // Wrapped responses for racks/ips/sla-events/refunds.
      .mockResolvedValueOnce({ racks: [{ id: 'rk1', name: 'A1' }], count: 1 })
      .mockResolvedValueOnce({ ips: [{ id: 'ip1', ip_address: '10.0.0.1' }], count: 1 })
      .mockResolvedValueOnce({ events: [{ id: 1, event_type: 'maint', started_at: null, ended_at: null, duration_minutes: null, maintenance: false, cause: '', notes: '' }], count: 1 })
      .mockResolvedValueOnce({ refunds: [{ id: 'rf1', invoice_id: 'i1', amount_cents: 100, status: 'completed' }], count: 1 })

    const { load, workspace } = useStaffWorkspace()
    await load()

    expect(workspace.value.customers).toHaveLength(1)
    expect(workspace.value.servers).toHaveLength(1)
    expect(workspace.value.orders).toHaveLength(1)
    expect(workspace.value.tickets).toHaveLength(1)
    expect(workspace.value.invoices).toHaveLength(1)
    expect(workspace.value.products).toHaveLength(1)
    expect(workspace.value.inventory).toHaveLength(0)
    expect(workspace.value.racks).toHaveLength(1)
    expect(workspace.value.ips).toHaveLength(1)
    expect(workspace.value.slaEvents).toHaveLength(1)
    expect(workspace.value.refunds).toHaveLength(1)
    expect(mockFetch).toHaveBeenCalledTimes(11)
  })

  it('load() tolerates failed endpoints (logs + falls back to empty)', async () => {
    // First 7 succeed empty; last 4 (wrapped) reject.
    mockFetch
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockRejectedValueOnce(new Error('500'))
      .mockRejectedValueOnce(new Error('500'))
      .mockRejectedValueOnce(new Error('500'))
      .mockRejectedValueOnce(new Error('500'))

    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { load, workspace } = useStaffWorkspace()
    await load()

    expect(workspace.value.racks).toEqual([])
    expect(workspace.value.ips).toEqual([])
    expect(workspace.value.slaEvents).toEqual([])
    expect(workspace.value.refunds).toEqual([])
    expect(warnSpy).toHaveBeenCalledTimes(4)
    warnSpy.mockRestore()
  })

  it('getCustomerById returns null for missing', async () => {
    mockFetch.mockResolvedValue([])
    const { load, getCustomerById } = useStaffWorkspace()
    await load()
    expect(getCustomerById('nope')).toBeNull()
  })

  it('getRackById / getIpById return null for missing', async () => {
    mockFetch.mockResolvedValue([])
    const { load, getRackById, getIpById } = useStaffWorkspace()
    await load()
    expect(getRackById('nope')).toBeNull()
    expect(getIpById('nope')).toBeNull()
  })

  it('openTicketCount excludes resolved + closed tickets', () => {
    const { workspace, openTicketCount } = useStaffWorkspace()
    workspace.value.tickets = [
      { id: 't1', subject: 'a', status: 'open' },
      { id: 't2', subject: 'b', status: 'resolved' },
      { id: 't3', subject: 'c', status: 'closed' },
      { id: 't4', subject: 'd', status: 'pending' },
    ]
    expect(openTicketCount.value).toBe(2)
  })

  it('openSlaEventCount counts only events with null ended_at', () => {
    const { workspace, openSlaEventCount } = useStaffWorkspace()
    workspace.value.slaEvents = [
      { id: 1, event_type: 'maint', started_at: null, ended_at: null, duration_minutes: null, maintenance: false, cause: '', notes: '' },
      { id: 2, event_type: 'down', started_at: null, ended_at: '2026-01-01', duration_minutes: 5, maintenance: false, cause: '', notes: '' },
    ]
    expect(openSlaEventCount.value).toBe(1)
  })
})
