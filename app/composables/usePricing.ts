import { ref, computed } from 'vue'

export interface Product {
  sku: string
  kind: 'tier' | 'addon' | 'fee' | 'metered' | 'one-time' | 'hardware-class'
  display_name: string
  description?: string | null
  monthly_cents: number | null
  metered_unit?: string | null
  metered_rate_cents?: number | null
  active: boolean
  sort_order: number
  metadata?: Record<string, unknown>
}

export interface HardwareClassCard {
  sku: string
  display_name: string
  description: string
  monthly_cents: number
  metadata: Record<string, unknown>
  available_count: number
}

// Module-scope shared state — RentBrowsePhase's `length === 0` guard now works
const _products = ref<Product[]>([])
const _hardwareClasses = ref<HardwareClassCard[]>([])
let _loadPromise: Promise<void> | null = null

export function usePricing() {
  const products = _products
  const hardwareClasses = _hardwareClasses

  async function loadAll() {
    if (_loadPromise) return _loadPromise
    _loadPromise = (async () => {
      try {
        const [prods, hw] = await Promise.all([
          $fetch<Product[]>('/api/order/products'),
          $fetch<HardwareClassCard[]>('/api/order/inventory?available_only=false'),
        ])
        _products.value = prods
        _hardwareClasses.value = hw
      } finally {
        // Allow re-load after this promise settles. Don't pin the resolved
        // promise — that would cache the result forever and prevent refresh.
        _loadPromise = null
      }
    })()
    return _loadPromise
  }

  const tiersByKind = computed(() => {
    const grouped: Record<string, Product[]> = {}
    for (const p of products.value) {
      if (!grouped[p.kind]) grouped[p.kind] = []
      grouped[p.kind]!.push(p)
    }
    for (const k of Object.keys(grouped)) {
      grouped[k]!.sort((a, b) => a.sort_order - b.sort_order)
    }
    return grouped
  })

  function formatPrice(cents: number | null) {
    if (cents === null || cents === undefined) return '—'
    return `$${(cents / 100).toFixed(2)}`
  }

  return { products, hardwareClasses, loadAll, tiersByKind, formatPrice }
}
