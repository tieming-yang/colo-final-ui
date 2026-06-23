// Singleton helper: mint or retrieve the guest JWT for /api/chat.
//
// Stored in localStorage under the same key the React tree uses
// (frontend/src/lib/guestSession.js — already live on .199). Keeping the
// key identical means a browser session that crosses both trees (e.g. when
// debugging .199 React vs .241 Vue side-by-side) reuses one guest identity.
//
// Endpoint: POST /api/guest/session → 201 { jwt, customer_id, expires_at }
// TTL is 24h server-side; treat anything within 60s of expiry as expired.
//
// Use this only for the Vera chat path (anonymous storefront visitors).
// Admin/system chats must NEVER auto-fall-back to guest — a 401 there is a
// real expiry that needs re-login.

/** Public so tests + cross-tree React parity callers can reference the
 *  canonical localStorage key without re-hardcoding the literal. */
export const GUEST_SESSION_KEY = "guest_session_v1"

export interface GuestSession {
  jwt: string
  customer_id: string
  expires_at: string // ISO 8601
}

// In-process memoization. localStorage is fast, but multiple concurrent
// Vera composables on the same page (PersonasVeraOverlay + order chat)
// would each parse the JSON on every readStoredSession() call. _cached
// short-circuits the parse + Date.parse on the hot path. _inflight
// dedupes concurrent ensureGuestSession() calls so a race between two
// composables doesn't double-mint.
let _cached: GuestSession | null = null
let _inflight: Promise<GuestSession> | null = null

/** Safe localStorage gate. Nuxt has ssr: false so this only runs client-side
 *  at runtime, but the bundler may evaluate top-level statements during
 *  static prerender of 200.html / 404.html where `localStorage` is undefined.
 *  Unit tests can patch a shim onto the global to flip the gate true. */
function hasStorage(): boolean {
  return typeof localStorage !== 'undefined'
}

function isFresh(s: GuestSession | null): s is GuestSession {
  return !!(s && s.expires_at && Date.parse(s.expires_at) > Date.now() + 60_000)
}

function readStoredSession(): GuestSession | null {
  if (isFresh(_cached)) return _cached
  if (!hasStorage()) return null
  const raw = localStorage.getItem(GUEST_SESSION_KEY)
  if (!raw) return null
  try {
    const obj = JSON.parse(raw) as GuestSession
    if (isFresh(obj)) {
      _cached = obj
      return obj
    }
  }
  catch {
    // fall through and re-mint
  }
  localStorage.removeItem(GUEST_SESSION_KEY)
  _cached = null
  return null
}

export async function ensureGuestSession(): Promise<GuestSession> {
  const existing = readStoredSession()
  if (existing) return existing
  // Dedupe concurrent callers: if a mint is already in flight, await it
  // instead of spinning up a second POST.
  if (_inflight) return _inflight
  _inflight = (async () => {
    // Bare $fetch (not useApiFetch) — guest session creation is by definition
    // unauthenticated; attaching a Bearer would only confuse the backend.
    const obj = await $fetch<GuestSession>("/api/guest/session", { method: "POST" })
    if (hasStorage()) localStorage.setItem(GUEST_SESSION_KEY, JSON.stringify(obj))
    _cached = obj
    return obj
  })()
  try {
    return await _inflight
  }
  finally {
    _inflight = null
  }
}

export function clearGuestSession(): void {
  // Drop the in-process cache; keep any inflight mint going (it will
  // overwrite _cached on success) so a clear() racing with the very mint
  // it triggered doesn't infinite-loop.
  _cached = null
  if (hasStorage()) localStorage.removeItem(GUEST_SESSION_KEY)
}

export function readGuestJwt(): string | null {
  return readStoredSession()?.jwt ?? null
}
