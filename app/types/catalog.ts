export interface ProductRow {
  id?: string
  sku: string
  kind: string
  display_name: string
  description?: string | null
  monthly_cents?: number | null
  metered_unit?: string | null
  metered_rate_cents?: number | null
  active: boolean
  sort_order: number
  metadata?: Record<string, unknown>
}

/** Mutable draft for the editor form — mirrors ProductRow but all optional scalars */
export type ProductDraft = {
  sku: string
  kind: string
  display_name: string
  description: string | null
  monthly_cents: number | null
  metered_unit: string | null
  metered_rate_cents: number | null
  active: boolean
  sort_order: number
  metadata: Record<string, unknown>
}
