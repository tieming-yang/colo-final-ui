import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useSettingsWorkspace } from '~/composables/useSettingsWorkspace'

const mockFetch = vi.fn()
vi.stubGlobal('$fetch', mockFetch)

describe('useSettingsWorkspace', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    mockFetch.mockReset()
    // Reset module-scope state — useSettingsWorkspace uses module-scope refs.
    const { workspace } = useSettingsWorkspace()
    workspace.value = {
      systemKeys: [], cronJobs: [], smsSends: [], emailSends: [],
      modules: [], health: null, stripeEvents: [],
    }
  })

  it('load() calls all 7 expected endpoints in parallel', async () => {
    // Default empty (mockResolvedValue applies to every call).
    mockFetch.mockResolvedValue([])
    // Wrapped endpoints want { jobs/sends/events } so the unwrap doesn't NPE.
    // Use mockImplementation to return the right shape per URL.
    mockFetch.mockImplementation((url: string) => {
      if (url === '/api/admin/crons')         return Promise.resolve({ jobs: [], count: 0 })
      if (url === '/api/admin/sms')           return Promise.resolve({ sends: [], count: 0 })
      if (url === '/api/admin/emails')        return Promise.resolve({ sends: [], count: 0 })
      if (url === '/api/admin/stripe-events') return Promise.resolve({ events: [], count: 0 })
      if (url === '/api/system/health')       return Promise.resolve({ db_ok: true, module_count: 0, failed_modules: [], python_version: '3.12.0' })
      return Promise.resolve([])
    })

    const { load } = useSettingsWorkspace()
    await load()

    const urls = mockFetch.mock.calls.map(c => c[0])
    expect(urls).toContain('/api/system/keys')
    expect(urls).toContain('/api/admin/crons')
    expect(urls).toContain('/api/admin/sms')
    expect(urls).toContain('/api/admin/emails')
    expect(urls).toContain('/api/system/modules')
    expect(urls).toContain('/api/system/health')
    expect(urls).toContain('/api/admin/stripe-events')
    expect(mockFetch).toHaveBeenCalledTimes(7)
  })

  it('failingCronCount counts non-ok cron jobs (uses last_status)', async () => {
    mockFetch.mockImplementation((url: string) => {
      if (url === '/api/admin/crons') {
        return Promise.resolve({
          jobs: [
            { name: 'a', last_status: 'ok' },
            { name: 'b', last_status: 'failed' },
            { name: 'c', last_status: 'error' },
            { name: 'd', last_status: null },     // never run — not counted
          ],
          count: 4,
        })
      }
      if (url === '/api/admin/sms')           return Promise.resolve({ sends: [], count: 0 })
      if (url === '/api/admin/emails')        return Promise.resolve({ sends: [], count: 0 })
      if (url === '/api/admin/stripe-events') return Promise.resolve({ events: [], count: 0 })
      if (url === '/api/system/health')       return Promise.resolve(null)
      return Promise.resolve([])
    })

    const { load, failingCronCount } = useSettingsWorkspace()
    await load()
    expect(failingCronCount.value).toBe(2)
  })

  it('formatCurrency takes cents', () => {
    const { formatCurrency } = useSettingsWorkspace()
    expect(formatCurrency(1499)).toBe('$14.99')
  })

  it('setSystemKey hits PUT /api/system/keys/<cat>/<key>', async () => {
    // Mutation calls PUT, then loadSystemKeys() calls GET — both must resolve.
    mockFetch.mockImplementation((_url: string, opts?: { method?: string }) => {
      if (opts?.method === 'PUT') return Promise.resolve({ ok: true })
      return Promise.resolve([])  // GET reload
    })
    const { setSystemKey } = useSettingsWorkspace()
    await setSystemKey('app', 'name', 'Test')

    const putCall = mockFetch.mock.calls.find(c => c[1]?.method === 'PUT')
    expect(putCall?.[0]).toBe('/api/system/keys/app/name')
    expect(putCall?.[1]?.body).toEqual({ value: 'Test', value_type: 'string' })
  })

  it('triggerCron hits POST /api/admin/crons/<name>/trigger', async () => {
    mockFetch.mockImplementation((_url: string, opts?: { method?: string }) => {
      if (opts?.method === 'POST') return Promise.resolve({ ok: true })
      // GET reload of /api/admin/crons returns wrapped shape
      return Promise.resolve({ jobs: [], count: 0 })
    })
    const { triggerCron } = useSettingsWorkspace()
    await triggerCron('billing-sweep')

    const postCall = mockFetch.mock.calls.find(c => c[1]?.method === 'POST')
    expect(postCall?.[0]).toBe('/api/admin/crons/billing-sweep/trigger')
  })
})
