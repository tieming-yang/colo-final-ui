import { computed } from 'vue'
import {
  DEFAULT_ROLE,
  ROLE_OPTIONS,
  getRoleRank,
  normalizeAppRole,
  roleMeetsAccess,
  type AccessLevel,
  type AppRole
} from '~/constants/access-control'

export function usePrototypeRole() {
  const roleCookie = useCookie<AppRole>('coloagents-role', {
    default: () => DEFAULT_ROLE,
    sameSite: 'lax'
  })
  const router = useRouter()
  const route = useRoute()

  const activeRole = computed<AppRole>({
    get() {
      const normalizedRole = normalizeAppRole(roleCookie.value)
      const resolvedRole = normalizedRole === 'admin' ? 'employee' : normalizedRole

      if (resolvedRole !== roleCookie.value) {
        roleCookie.value = resolvedRole
      }

      return resolvedRole
    },
    set(value) {
      roleCookie.value = value
    }
  })

  const activeRoleMeta = computed(() => {
    return ROLE_OPTIONS.find(role => role.key === activeRole.value) ?? ROLE_OPTIONS[0]
  })

  const roleLandingPath: Record<AppRole, string> = {
    guest: '/',
    customer: '/customer',
    employee: '/admin',
    admin: '/admin',
    sysadmin: '/settings'
  }

  async function setRole(role: AppRole) {
    const previousRole = activeRole.value

    activeRole.value = role

    if (!import.meta.client || previousRole === role) {
      return
    }

    const target = versionPath(roleLandingPath[role])

    if (role === 'guest') {
      if (route.path !== target) {
        await router.push(target)
      }
      return
    }

    if (role === 'customer') {
      const customerBase = versionPath('/customer')
      if (!route.path.startsWith(customerBase)) {
        await router.push(target)
      }
      return
    }

    if (role === 'sysadmin') {
      if (!route.path.startsWith(versionPath('/settings'))) {
        await router.push(target)
      }
      return
    }

    if (role === 'employee' || role === 'admin') {
      if (!route.path.startsWith(versionPath('/admin'))) {
        await router.push(target)
      }
    }
  }

  function hasRoleAtLeast(role: AppRole) {
    return getRoleRank(activeRole.value) >= getRoleRank(role)
  }

  function canAccess(access: AccessLevel) {
    return roleMeetsAccess(activeRole.value, access)
  }

  return {
    roles: ROLE_OPTIONS.filter(role => role.key !== 'admin'),
    activeRole,
    activeRoleMeta,
    setRole,
    hasRoleAtLeast,
    canAccess
  }
}
