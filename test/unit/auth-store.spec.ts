import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from '~/stores/auth'

describe('useAuthStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts unauthenticated', () => {
    const auth = useAuthStore()
    expect(auth.isAuthenticated).toBe(false)
    expect(auth.user).toBe(null)
    expect(auth.role).toBe(null)
  })

  it('sets user + role on login', () => {
    const auth = useAuthStore()
    auth.setUser({ id: 'u1', email: 'a@b.c', name: 'A', role: 'customer' })
    expect(auth.isAuthenticated).toBe(true)
    expect(auth.user?.email).toBe('a@b.c')
    expect(auth.role).toBe('customer')
  })

  it('clears state on logout', () => {
    const auth = useAuthStore()
    auth.setUser({ id: 'u1', email: 'a@b.c', name: 'A', role: 'technician' })
    auth.clear()
    expect(auth.isAuthenticated).toBe(false)
    expect(auth.user).toBe(null)
  })

  it('isAdmin returns true only for admin roles', () => {
    const auth = useAuthStore()
    auth.setUser({ id: 'u1', email: 'a@b.c', name: 'A', role: 'technician' })
    expect(auth.isAdmin).toBe(true)
    auth.setUser({ id: 'u2', email: 'b@c.d', name: 'B', role: 'customer' })
    expect(auth.isAdmin).toBe(false)
  })
})
