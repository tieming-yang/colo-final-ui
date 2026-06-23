import { useAuthStore, type UserRole } from '~/stores/auth'

interface LoginInput {
  email: string
  password: string
  kind: 'customer' | 'admin'
}

interface SignupInput {
  email: string
  password: string
  name: string
}

interface CustomerLoginResponse {
  token: string
  customer: { id: string; email: string; name: string }
}

interface AdminLoginResponse {
  token: string
  admin: { id: string; email: string; name: string; role: UserRole }
}

// Cookie name used to persist the JWT across page reloads + tab restarts.
// 30-day SameSite=Lax matches the backend's customer JWT TTL window.
const TOKEN_COOKIE_NAME = 'coloagents-auth-token'

function _tokenCookie() {
  // Wrapped so callers don't have to redeclare the options on every read.
  return useCookie<string | null>(TOKEN_COOKIE_NAME, {
    sameSite: 'lax',
    secure: false,        // .241 is HTTP; .199 served over HTTPS by Caddy works either way
    maxAge: 60 * 60 * 24 * 30,
    default: () => null,
  })
}

export function useAuth() {
  // Access store lazily inside each action so Pinia is guaranteed to be
  // initialized before the call. Calling useAuthStore() at composable
  // setup time can race with Pinia plugin registration in nuxt generate.
  function store() {
    return useAuthStore()
  }

  function persistToken(token: string | null) {
    store().setToken(token)
    _tokenCookie().value = token
  }

  async function login(input: LoginInput) {
    const path = input.kind === 'admin' ? '/api/admin/auth/login' : '/api/auth/login'
    const r = await $fetch<CustomerLoginResponse | AdminLoginResponse>(path, {
      method: 'POST',
      body: { email: input.email, password: input.password },
    })

    persistToken(r.token)

    if ('admin' in r) {
      store().setUser({
        id: r.admin.id,
        email: r.admin.email,
        name: r.admin.name,
        role: r.admin.role,
      })
    } else {
      store().setUser({
        id: r.customer.id,
        email: r.customer.email,
        name: r.customer.name,
        role: 'customer',
      })
    }
  }

  async function signup(input: SignupInput) {
    const r = await $fetch<CustomerLoginResponse>('/api/auth/signup', {
      method: 'POST',
      body: input,
    })
    persistToken(r.token)
    store().setUser({
      id: r.customer.id,
      email: r.customer.email,
      name: r.customer.name,
      role: 'customer',
    })
  }

  async function logout() {
    const isAdminSession = useAuthStore().isAdmin
    const path = isAdminSession ? '/api/admin/auth/logout' : '/api/auth/logout'
    const token = _tokenCookie().value
    try {
      await $fetch(path, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
    } catch {
      // best-effort — clear state regardless
    }
    persistToken(null)
    useAuthStore().clear()
  }

  async function restoreFromCookie() {
    const token = _tokenCookie().value
    if (!token) {
      try { store().clear() } catch { /* Pinia not yet initialised — safe to ignore */ }
      return
    }
    // Mirror the cookie token into Pinia state so request interceptors
    // can read it before the first /api/auth/me round-trip resolves.
    try { store().setToken(token) } catch { /* Pinia not yet initialised */ }

    try {
      const me = await $fetch<{ id: string; email: string; name: string; role: UserRole }>('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      })
      store().setUser(me)
    } catch {
      // 401 (token expired/revoked) or network error — clear stale state.
      try {
        persistToken(null)
        store().clear()
      } catch { /* Pinia not yet initialised */ }
    }
  }

  return { login, signup, logout, restoreFromCookie }
}
