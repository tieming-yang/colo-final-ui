import { defineStore } from 'pinia'

export type UserRole = 'customer' | 'guest' | 'technician' | 'support' | 'manager' | 'owner'

export interface AuthUser {
  id: string
  email: string
  name: string
  role: UserRole
  company?: string | null
}

const ADMIN_ROLES: UserRole[] = ['technician', 'support', 'manager', 'owner']

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as AuthUser | null,
    token: null as string | null,
  }),

  getters: {
    isAuthenticated: (state) => state.user !== null,
    role: (state) => state.user?.role ?? null,
    isAdmin: (state) => state.user !== null && ADMIN_ROLES.includes(state.user.role),
    isCustomer: (state) => state.user?.role === 'customer' || state.user?.role === 'guest',
  },

  actions: {
    setUser(user: AuthUser) {
      this.user = user
    },
    setToken(token: string | null) {
      this.token = token
    },
    clear() {
      this.user = null
      this.token = null
    },
  },
})
