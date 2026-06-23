// frontend-vue/app/types/personas.ts
import type { InjectionKey, Ref } from 'vue'

/** Popup kinds Vera (and other personas) may surface via pop_onto_desk. */
export type PopupKind = 'server' | 'invoice' | 'ticket' | 'order' | 'quote'

/** Known SSE block kinds emitted by /api/chat. Documented set — backend
 *  may add new kinds (e.g. `cost`, `usage`) without breaking the stream;
 *  unknown kinds are silently ignored by current consumers. */
export type VeraBlockKind =
  | 'text'
  | 'brain_resolved'
  | 'status'
  | 'tool_use'
  | 'popup_ref'
  | 'done'

/** A reference Vera emits when she wants the UI to surface an entity. */
export interface PopupRef {
  kind: PopupKind
  id:   string
}

/**
 * Map: popup kind → JWT-scoped entity GET URL.
 *
 * Routes verified against backend 2026-05-11:
 *   quote   → /api/order/session/{id}      EXISTS  (order_session.py:74)
 *   server  → /api/servers/{id}            EXISTS  (servers.py:39)
 *   ticket  → /api/tickets/{id}            EXISTS  (tickets.py:87)
 *   order   → /api/orders/{id}             MISSING (list only); EntityCard renders "Couldn't load order" fallback
 *   invoice → /api/invoices/{id}           MISSING (list only); EntityCard renders "Couldn't load invoice" fallback
 *
 * When the backend adds the missing detail endpoints, EntityCard auto-recovers.
 */
export const ENTITY_FETCH_MAP: Record<PopupKind, (id: string) => string> = {
  quote:   (id) => `/api/order/session/${id}`,
  order:   (id) => `/api/orders/${id}`,
  server:  (id) => `/api/servers/${id}`,
  invoice: (id) => `/api/invoices/${id}`,
  ticket:  (id) => `/api/tickets/${id}`,
}

/** Map: popup kind → frontend deep link target */
export const DEEP_LINK_MAP: Record<PopupKind, (id: string) => string> = {
  quote:   (id) => `/order?session=${id}`,
  order:   (id) => `/customer/orders/${id}`,
  server:  (id) => `/customer/services/${id}`,
  invoice: (id) => `/customer/billing/invoices/${id}`,
  ticket:  (id) => `/customer/tickets/${id}`,
}

/**
 * Injection key for the currently-active order phase. /order page provides
 * this; useVera consumes it to prepend phase context to outgoing messages.
 * Null/undefined when not on /order (other pages don't inject this).
 */
export const OrderPhaseKey: InjectionKey<Ref<string | undefined>> =
  Symbol('OrderPhaseKey')

/**
 * Builds the system-context prefix injected into Vera message bodies when
 * the customer is mid-/order flow. Test assertions and parsers should import
 * this rather than hard-code the string format.
 */
export function orderPhasePrefix(phase: string): string {
  return `[Order phase: ${phase}]\n\n`
}
