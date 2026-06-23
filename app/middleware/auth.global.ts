import { useAuthStore } from '~/stores/auth'

const PUBLIC_PATHS = new Set([
  '/',
  '/login',
  '/signup',
  '/sign-in',
  '/sign-up',
  '/pricing',
  '/order',
])

const PUBLIC_PREFIXES = [
  '/order/',   // /order/success, /order/failed
  '/legal/',   // /legal/terms, /legal/privacy (if Vue serves them)
]

export default defineNuxtRouteMiddleware((to) => {
  // Skip on server (ssr: false — this guard only matters in the browser).
  // Also guards against Pinia not yet being initialized during nuxt generate.
  if (import.meta.server) return

  const path = to.path
  if (PUBLIC_PATHS.has(path)) return
  if (PUBLIC_PREFIXES.some(prefix => path.startsWith(prefix))) return

  // Pinia may not be initialised yet during the very first middleware run in
  // nuxt generate — wrap defensively so the app doesn't crash with "_s" error.
  let isAuthenticated = false
  try {
    const auth = useAuthStore()
    isAuthenticated = auth.isAuthenticated
  } catch {
    // Pinia not ready; treat as unauthenticated and redirect to login.
    isAuthenticated = false
  }

  if (isAuthenticated) return

  // Protected route + not authenticated → bounce to login with redirect param.
  return navigateTo({
    path: '/login',
    query: { redirect: path },
  })
})
