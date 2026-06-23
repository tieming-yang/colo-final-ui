import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware(() => {
  // Guard against Pinia not yet initialised (can happen during nuxt generate
  // or on the very first middleware run before Pinia plugin is set up).
  if (import.meta.server) return

  let isAuthenticated = false
  let isAdmin = false
  try {
    const auth = useAuthStore()
    isAuthenticated = auth.isAuthenticated
    isAdmin = auth.isAdmin
  } catch {
    return
  }

  if (!isAuthenticated) return

  // Already logged in — send them to their dashboard.
  const dest = isAdmin ? '/admin' : '/customer'
  return navigateTo(dest)
})
