import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuth } from '~/composables/useAuth'
import { useAuthStore } from '~/stores/auth'

const mockFetch = vi.fn()
vi.stubGlobal('$fetch', mockFetch)

// useAuth now persists the JWT into a cookie via useCookie(). The composable
// is auto-imported by Nuxt at runtime but the unit harness doesn't bring it in,
// so stub a minimal ref-shaped value object.
vi.stubGlobal('useCookie', () => ({ value: null }))

describe('useAuth', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    mockFetch.mockReset()
  })

  it('login (customer) sets the store on 200', async () => {
    mockFetch.mockResolvedValueOnce({
      token: 'jwt-customer-1',
      customer: { id: 'c1', email: 'a@b.c', name: 'A' },
    })
    const { login } = useAuth()
    await login({ email: 'a@b.c', password: 'pw-long-enough', kind: 'customer' })

    const auth = useAuthStore()
    expect(auth.isAuthenticated).toBe(true)
    expect(auth.user?.email).toBe('a@b.c')
    expect(auth.role).toBe('customer')
    expect(mockFetch).toHaveBeenCalledWith('/api/auth/login', expect.objectContaining({
      method: 'POST',
      body: { email: 'a@b.c', password: 'pw-long-enough' },
    }))
  })

  it('login (admin) hits the admin endpoint', async () => {
    mockFetch.mockResolvedValueOnce({
      token: 'jwt-admin-1',
      admin: { id: 'a1', email: 'op@x.y', name: 'Op', role: 'technician' },
    })
    const { login } = useAuth()
    await login({ email: 'op@x.y', password: 'pw-long-enough', kind: 'admin' })

    const auth = useAuthStore()
    expect(auth.isAdmin).toBe(true)
    expect(auth.role).toBe('technician')
    expect(mockFetch).toHaveBeenCalledWith('/api/admin/auth/login', expect.anything())
  })

  it('login throws on non-200', async () => {
    mockFetch.mockRejectedValueOnce(new Error('401'))
    const { login } = useAuth()
    await expect(login({ email: 'a@b.c', password: 'wrong', kind: 'customer' })).rejects.toThrow()
    const auth = useAuthStore()
    expect(auth.isAuthenticated).toBe(false)
  })

  it('logout clears the store', async () => {
    const auth = useAuthStore()
    auth.setUser({ id: 'u1', email: 'a@b.c', name: 'A', role: 'customer' })
    mockFetch.mockResolvedValueOnce({})
    const { logout } = useAuth()
    await logout()
    expect(auth.isAuthenticated).toBe(false)
  })
})
