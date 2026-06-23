import { describe, it, expect, beforeEach, vi } from 'vitest'
import { usePricing } from '~/composables/usePricing'

const mockFetch = vi.fn()
vi.stubGlobal('$fetch', mockFetch)

describe('usePricing', () => {
  beforeEach(() => {
    mockFetch.mockReset()
    // Reset module-scope state — usePricing now uses module-scope refs
    const { products, hardwareClasses } = usePricing()
    products.value = []
    hardwareClasses.value = []
  })

  it('loadAll() returns products + hardware classes', async () => {
    mockFetch
      .mockResolvedValueOnce([
        { sku: 'tier-watch', kind: 'tier', display_name: 'Watch', monthly_cents: 499, sort_order: 10 },
        { sku: 'tier-manage', kind: 'tier', display_name: 'Manage', monthly_cents: 1499, sort_order: 20 },
      ])
      .mockResolvedValueOnce([
        { sku: 'hardware-basic-ssd', display_name: 'Basic', description: '...', monthly_cents: 8900, metadata: { typical_watts: 180 }, available_count: 0 },
      ])

    const { loadAll, products, hardwareClasses } = usePricing()
    await loadAll()
    expect(products.value).toHaveLength(2)
    expect(hardwareClasses.value).toHaveLength(1)
    expect(hardwareClasses.value[0].sku).toBe('hardware-basic-ssd')
  })

  it('tiersByKind groups products by kind', async () => {
    mockFetch
      .mockResolvedValueOnce([
        { sku: 'tier-watch', kind: 'tier', display_name: 'Watch', monthly_cents: 499, sort_order: 10 },
        { sku: 'tier-manage', kind: 'tier', display_name: 'Manage', monthly_cents: 1499, sort_order: 20 },
        { sku: 'addon-protected-ip', kind: 'addon', display_name: 'IP', monthly_cents: 499, sort_order: 30 },
      ])
      .mockResolvedValueOnce([])

    const { loadAll, tiersByKind } = usePricing()
    await loadAll()
    expect(tiersByKind.value.tier).toHaveLength(2)
    expect(tiersByKind.value.addon).toHaveLength(1)
  })
})
