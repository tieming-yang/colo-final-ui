import { resolveRouteAccess, roleMatchesRouteAccess } from '~/constants/access-control'
import { stripVersionPrefix } from '~/utils/versionPath'
import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware((to) => {
  // Skip on server — this guard only applies in the browser.
  if (import.meta.server) return

  // If the user is not authenticated (no real session), let auth.global.ts
  // handle the redirect to /login. This guard is only for prototype role
  // checks on top of an already-authenticated session.
  let isAuthenticated = false
  try {
    isAuthenticated = useAuthStore().isAuthenticated
  } catch {
    return
  }
  if (!isAuthenticated) return

  const { activeRole } = usePrototypeRole()
  const pathWithoutVersion = stripVersionPrefix(to.path)
  const rule = resolveRouteAccess(pathWithoutVersion)

  if (!rule || roleMatchesRouteAccess(activeRole.value, rule)) {
    return
  }

  return navigateTo({
    path: versionPath('/error'),
    query: {
      from: to.fullPath,
      required: rule.access,
      role: activeRole.value
    }
  })
})
