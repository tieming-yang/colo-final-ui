// Authenticated $fetch wrapper. Reads the JWT from the Pinia auth store and
// attaches it as Authorization: Bearer on every outgoing request. Without
// this, every customer/admin endpoint call (which all gate on the Bearer
// header — see modules/base/auth/deps.py) silently 401s.
//
// Use this everywhere the page needs auth — workspace data, persona chat,
// settings mutators, MCP tool routes. Bare $fetch (no Bearer) is reserved
// for /api/auth/login, /api/auth/signup, and other public endpoints.
//
// Guest fallback (Vera chat only):
//
//   apiFetch('/api/chat', { method: 'POST', body }, { allowGuestFallback: true })
//
// When the per-call opt-in flag is set AND the auth store has no real
// customer/admin token, the wrapper mints (or reuses) a guest JWT via
// /api/guest/session and attaches it. On a 401 response the guest session is
// cleared, re-minted, and the request retried once. Admin/system chat must
// NEVER pass this flag — a 401 there is a real expiry that requires the
// human to re-log in.
import { useAuthStore } from '~/stores/auth'
import { ensureGuestSession, readGuestJwt, clearGuestSession } from '~/composables/useGuestSession'

// Mirror the option shape Nuxt's $fetch accepts (NitroFetchOptions). We can't
// import that type directly without dragging in nitro types, so duplicate the
// fields we actually use. `method` is intentionally the strict-literal union
// expected by $fetch; widening it (e.g. via ofetch's FetchOptions) breaks the
// final $fetch call's overload resolution.
type ApiFetchOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS' |
           'get' | 'post' | 'put' | 'patch' | 'delete' | 'head' | 'options'
  body?: unknown
  headers?: Record<string, string>
  query?: Record<string, unknown>
  params?: Record<string, unknown>
  credentials?: RequestCredentials
  signal?: AbortSignal
}

export interface ApiFetchExtras {
  /** Opt-in: when true AND the auth store has no real token, attach a guest
   *  JWT (minting one if needed). On 401 the guest session is cleared,
   *  re-minted, and the request retried once. Vera storefront chat only. */
  allowGuestFallback?: boolean
}

/** Read the real customer/admin token from the Pinia auth store, or null
 *  if the store isn't initialised yet (plugin race) or no user is logged in. */
function readStoreToken(): string | null {
  try {
    return useAuthStore().token
  }
  catch {
    // Pinia not yet initialised — safe to treat as anonymous.
    return null
  }
}

/** True when the Pinia auth store holds a real customer/admin JWT. Used by
 *  the Vera storefront chat path to decide whether a 401 came from the
 *  guest mint (recoverable — clear + re-mint + retry) or a real user-token
 *  expiry (fatal — surface the friendly "I'll come online once your email
 *  is verified" message). Public export so the streaming chat path can
 *  reuse the same shape without re-implementing the try/catch. */
export function hasRealToken(): boolean {
  return Boolean(readStoreToken())
}

/** Resolve auth headers preferring the real user token; fall back to a
 *  freshly-minted (or cached) guest JWT when not present. Mirrors the
 *  `authHeaderWithGuest` returned by useApiFetch() — exported as a free
 *  function so non-composable streaming callers (postVeraStream) can use
 *  it without instantiating the whole composable. */
async function resolveAuthHeaders(opts: { allowGuestFallback?: boolean }): Promise<Record<string, string>> {
  const real = readStoreToken()
  if (real) return { Authorization: `Bearer ${real}` }
  if (!opts.allowGuestFallback) return {}
  try {
    const sess = await ensureGuestSession()
    return { Authorization: `Bearer ${sess.jwt}` }
  }
  catch {
    return {}
  }
}

/** POST /api/chat with SSE-streaming Response.
 *  - Builds auth headers via real token (preferred) → guest JWT (if allowed).
 *  - On 401 + allowGuestFallback + no real token: clear guest, re-mint, retry once.
 *  - Returns the final Response (caller checks .ok / drains body). */
export async function postVeraStream(
  body: object,
  opts: { allowGuestFallback?: boolean } = {},
): Promise<Response> {
  const buildHeaders = () => resolveAuthHeaders(opts)
  let r = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await buildHeaders()) },
    body: JSON.stringify(body),
  })
  if (r.status === 401 && opts.allowGuestFallback && !hasRealToken()) {
    clearGuestSession()
    await ensureGuestSession()
    r = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(await buildHeaders()) },
      body: JSON.stringify(body),
    })
  }
  return r
}

export function useApiFetch() {
  function authHeader(): Record<string, string> {
    const token = readStoreToken()
    return token ? { Authorization: `Bearer ${token}` } : {}
  }

  /** Lookup OR mint a guest JWT. Caller-side use is rare; callers should
   *  pass allowGuestFallback: true to apiFetch and let it handle the dance. */
  async function resolveGuestToken(): Promise<string | null> {
    const cached = readGuestJwt()
    if (cached) return cached
    try {
      const sess = await ensureGuestSession()
      return sess.jwt
    }
    catch {
      return null
    }
  }

  /** Auth header preferring the real user token; if absent and guest is
   *  allowed, mints/reuses the guest JWT. Returns an empty record when
   *  neither path yields a token (the request will go out unauthenticated
   *  and the backend will return 401 — same as the un-flagged path). */
  async function authHeaderWithGuest(): Promise<Record<string, string>> {
    const real = readStoreToken()
    if (real) return { Authorization: `Bearer ${real}` }
    const guest = await resolveGuestToken()
    return guest ? { Authorization: `Bearer ${guest}` } : {}
  }

  function statusFromError(e: unknown): number | undefined {
    const err = e as { statusCode?: number, response?: { status?: number }, status?: number }
    return err?.statusCode ?? err?.response?.status ?? err?.status
  }

  async function apiFetch<T = unknown>(
    url: string,
    opts: ApiFetchOptions = {},
    extras: ApiFetchExtras = {},
  ): Promise<T> {
    const buildHeaders = async (): Promise<Record<string, string>> => ({
      ...(opts.headers ?? {}),
      ...(extras.allowGuestFallback ? await authHeaderWithGuest() : authHeader()),
    })

    const headers = await buildHeaders()
    try {
      return await $fetch<T>(url, { ...opts, headers } as Parameters<typeof $fetch<T>>[1]) as T
    }
    catch (e) {
      // Guest 401 retry: clear + re-mint + try once more. Only when the
      // caller opted in AND there's no real user token (so we know the 401
      // came from the guest path, not a real expiring admin/customer session).
      if (
        extras.allowGuestFallback
        && statusFromError(e) === 401
        && !readStoreToken()
      ) {
        clearGuestSession()
        // ensureGuestSession will mint a fresh one; if that throws, propagate.
        await ensureGuestSession()
        const retryHeaders = await buildHeaders()
        return await $fetch<T>(url, { ...opts, headers: retryHeaders } as Parameters<typeof $fetch<T>>[1]) as T
      }
      throw e
    }
  }

  return { apiFetch, authHeader, authHeaderWithGuest }
}
