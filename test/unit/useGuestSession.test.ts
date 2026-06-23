// Unit tests for useGuestSession.
//
// localStorage is stubbed via a Map-backed shim — vitest's node environment
// has no DOM, and importing happy-dom for one composable is overkill. The
// shim is good enough to prove the cache-hit/expiry-miss/clear contract.
//
// $fetch is the Nuxt global; we mock it via globalThis assignment.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Composable uses typeof localStorage !== 'undefined' as its storage gate
// (prerender-safe in Nuxt; matches the typeof-window pattern in utils/
// versionPath.ts). Patching a Map-backed shim onto globalThis flips it true
// inside the unit-env tests without needing happy-dom.

// ---- localStorage shim --------------------------------------------------
class LSShim {
  private map = new Map<string, string>()
  getItem(k: string): string | null { return this.map.get(k) ?? null }
  setItem(k: string, v: string): void { this.map.set(k, v) }
  removeItem(k: string): void { this.map.delete(k) }
  clear(): void { this.map.clear() }
}

// ---- module under test --------------------------------------------------
// Import after stubs are in place so the module sees the patched globals.
let modUnderTest: typeof import('../../app/composables/useGuestSession')

beforeEach(async () => {
  vi.resetModules()
  vi.stubGlobal('localStorage', new LSShim())
  // Re-import fresh per test so the module's lexical state is clean.
  modUnderTest = await import('../../app/composables/useGuestSession')
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('useGuestSession', () => {
  it('mints a new session via $fetch when nothing cached', async () => {
    const future = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    const fakeFetch = vi.fn().mockResolvedValue({
      jwt: 'jwt-abc',
      customer_id: 'cust-1',
      expires_at: future,
    })
    vi.stubGlobal('$fetch', fakeFetch)

    const sess = await modUnderTest.ensureGuestSession()
    expect(sess.jwt).toBe('jwt-abc')
    expect(fakeFetch).toHaveBeenCalledWith('/api/guest/session', { method: 'POST' })
    expect(modUnderTest.readGuestJwt()).toBe('jwt-abc')
  })

  it('reuses cached session when not near expiry', async () => {
    const future = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    localStorage.setItem(modUnderTest.GUEST_SESSION_KEY, JSON.stringify({
      jwt: 'jwt-cached', customer_id: 'cust-c', expires_at: future,
    }))
    const fakeFetch = vi.fn()
    vi.stubGlobal('$fetch', fakeFetch)

    const sess = await modUnderTest.ensureGuestSession()
    expect(sess.jwt).toBe('jwt-cached')
    expect(fakeFetch).not.toHaveBeenCalled()
  })

  it('re-mints when cached session is expired', async () => {
    const past = new Date(Date.now() - 1000).toISOString()
    localStorage.setItem(modUnderTest.GUEST_SESSION_KEY, JSON.stringify({
      jwt: 'jwt-old', customer_id: 'cust-o', expires_at: past,
    }))
    const future = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    const fakeFetch = vi.fn().mockResolvedValue({
      jwt: 'jwt-fresh', customer_id: 'cust-f', expires_at: future,
    })
    vi.stubGlobal('$fetch', fakeFetch)

    const sess = await modUnderTest.ensureGuestSession()
    expect(sess.jwt).toBe('jwt-fresh')
    expect(fakeFetch).toHaveBeenCalledOnce()
  })

  it('re-mints when cached session is within 60s of expiry', async () => {
    const almostExpired = new Date(Date.now() + 30_000).toISOString()
    localStorage.setItem(modUnderTest.GUEST_SESSION_KEY, JSON.stringify({
      jwt: 'jwt-30s', customer_id: 'cust-x', expires_at: almostExpired,
    }))
    const future = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    const fakeFetch = vi.fn().mockResolvedValue({
      jwt: 'jwt-fresh', customer_id: 'cust-f', expires_at: future,
    })
    vi.stubGlobal('$fetch', fakeFetch)

    const sess = await modUnderTest.ensureGuestSession()
    expect(sess.jwt).toBe('jwt-fresh')
  })

  it('re-mints when localStorage contains corrupt JSON', async () => {
    localStorage.setItem(modUnderTest.GUEST_SESSION_KEY, '{not-json')
    const future = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    const fakeFetch = vi.fn().mockResolvedValue({
      jwt: 'jwt-fresh', customer_id: 'cust-f', expires_at: future,
    })
    vi.stubGlobal('$fetch', fakeFetch)

    const sess = await modUnderTest.ensureGuestSession()
    expect(sess.jwt).toBe('jwt-fresh')
    expect(localStorage.getItem(modUnderTest.GUEST_SESSION_KEY)).toContain('jwt-fresh')
  })

  it('clearGuestSession removes the localStorage entry', async () => {
    const future = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    localStorage.setItem(modUnderTest.GUEST_SESSION_KEY, JSON.stringify({
      jwt: 'jwt', customer_id: 'c', expires_at: future,
    }))
    modUnderTest.clearGuestSession()
    expect(localStorage.getItem(modUnderTest.GUEST_SESSION_KEY)).toBeNull()
    expect(modUnderTest.readGuestJwt()).toBeNull()
  })

  it('readGuestJwt returns null when no session', async () => {
    expect(modUnderTest.readGuestJwt()).toBeNull()
  })
})
