import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useCustomerWorkspace } from '~/composables/useCustomerWorkspace'
import { useAuthStore } from '~/stores/auth'

const mockFetch = vi.fn()
vi.stubGlobal('$fetch', mockFetch)

describe('useCustomerWorkspace', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    mockFetch.mockReset()
  })

  it('load() calls all 6 expected endpoints in parallel', async () => {
    mockFetch.mockResolvedValue([])  // any payload, just count calls
    mockFetch.mockResolvedValueOnce({ servers: { items: [] }, invoices: { items: [] }, tickets: { items: [] } })  // dashboard

    const { load } = useCustomerWorkspace()
    await load()

    const urls = mockFetch.mock.calls.map(c => c[0])
    expect(urls).toContain('/api/me/dashboard')
    expect(urls).toContain('/api/orders')
    expect(urls).toContain('/api/me/ips')
    expect(urls).toContain('/api/me/tax-certs')
    expect(urls).toContain('/api/me/notifications')
    expect(urls).toContain('/api/customer/audit/me')
  })

  it('services computed reads from dashboard.servers.items', async () => {
    mockFetch.mockResolvedValueOnce({
      servers: { items: [{ id: 's1', make_model: 'R740', status: 'online' }] },
      invoices: { items: [] }, tickets: { items: [] },
    })
    mockFetch.mockResolvedValue([])

    const { load, services } = useCustomerWorkspace()
    await load()
    expect(services.value.length).toBe(1)
    expect(services.value[0].id).toBe('s1')
  })

  it('formatCurrency takes cents', () => {
    const { formatCurrency } = useCustomerWorkspace()
    expect(formatCurrency(1499)).toBe('$14.99')
    expect(formatCurrency(0)).toBe('$0.00')
  })

  it('company falls back to email when account.company is null', async () => {
    mockFetch.mockResolvedValue([])
    mockFetch.mockResolvedValueOnce({ servers: { items: [] }, invoices: { items: [] }, tickets: { items: [] } })

    const auth = useAuthStore()
    auth.setUser({ id: 'c1', email: 'fresh@example.com', name: 'Fresh', role: 'customer' })

    const { load, company } = useCustomerWorkspace()
    await load()
    expect(company.value).toBe('fresh@example.com')
  })
})
