export interface InventoryRow {
  id: string
  datacenter_id: string | null
  rack_id: string | null
  make_model: string
  serial_number: string | null
  type: string
  status: string
  product_sku: string | null
  customer_id: string | null
  ipmi_address: string | null
  polled_config: Record<string, unknown> | null
  polled_at: string | null
  rented_at: string | null
  released_at: string | null
  notes: string | null
  created_at: string | null
  updated_at: string | null
}

/** Body for POST /api/admin/inventory */
export interface InventoryRegisterDraft {
  rack_id: string
  position_u: number
  make_model: string
  serial_number: string
  ipmi_address: string
  product_sku: string
}

export const STATUS_OPTIONS = [
  'in_service',
  'spare',
  'maintenance',
  'rma',
  'decommissioned',
] as const

export type BmStatus = (typeof STATUS_OPTIONS)[number]
