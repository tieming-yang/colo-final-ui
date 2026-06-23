export const ROLE_OPTIONS = [
  {
    key: 'guest',
    label: 'Guest',
    description: 'Public visitor and guest checkout access.'
  },
  {
    key: 'customer',
    label: 'Customer',
    description: 'Signed-in customer account access.'
  },
  {
    key: 'employee',
    label: 'Employee',
    description: 'Internal support and operations access.'
  },
  {
    key: 'admin',
    label: 'Admin',
    description: 'Administrative customer and order management.'
  },
  {
    key: 'sysadmin',
    label: 'Sysadmin',
    description: 'System settings, integrations, and security.'
  }
] as const

export type AppRole = typeof ROLE_OPTIONS[number]['key']

export type AccessLevel = 'public' | 'signed-in' | AppRole

export interface RouteAccessRule {
  id: string
  label: string
  access: AccessLevel
  comparison?: 'minimum' | 'exact'
  match: 'exact' | 'prefix'
  path: string
}

export const DEFAULT_ROLE: AppRole = 'guest'

export const ROLE_ORDER = ROLE_OPTIONS.map(role => role.key)

export const PUBLIC_ROUTE_RULES: RouteAccessRule[] = [
  { id: 'home', label: 'Front page / ordering entry', access: 'public', match: 'exact', path: '/' },
  { id: 'pricing', label: 'Plans and resource options', access: 'public', match: 'exact', path: '/pricing' },
  { id: 'order', label: 'Start order flow', access: 'public', match: 'exact', path: '/order' },
  { id: 'signin', label: 'Sign in', access: 'public', match: 'exact', path: '/login' },
  { id: 'signup', label: 'Create account', access: 'public', match: 'exact', path: '/signup' },
  { id: 'error', label: 'Forbidden', access: 'public', match: 'exact', path: '/error' }
]

export const PROTECTED_ROUTE_RULES: RouteAccessRule[] = [
  { id: 'customer', label: 'Customer workspace', access: 'customer', comparison: 'exact', match: 'prefix', path: '/customer' },
  { id: 'admin', label: 'Internal administration', access: 'employee', match: 'prefix', path: '/admin' },
  { id: 'settings', label: 'System settings', access: 'sysadmin', match: 'prefix', path: '/settings' },
  { id: 'api', label: 'Backend API', access: 'signed-in', match: 'prefix', path: '/api' }
]

export const ROUTE_ACCESS_RULES = [
  ...PUBLIC_ROUTE_RULES,
  ...PROTECTED_ROUTE_RULES
] as const satisfies readonly RouteAccessRule[]

export function isAppRole(value: unknown): value is AppRole {
  return typeof value === 'string' && ROLE_ORDER.includes(value as AppRole)
}

export function normalizeAppRole(value: unknown): AppRole {
  if (value === 'user') {
    return 'customer'
  }

  return isAppRole(value) ? value : DEFAULT_ROLE
}

export function getRoleRank(role: AppRole) {
  return ROLE_ORDER.indexOf(role)
}

export function roleMeetsAccess(role: AppRole, access: AccessLevel) {
  if (access === 'public') {
    return true
  }

  if (access === 'signed-in') {
    return role !== 'guest'
  }

  return getRoleRank(role) >= getRoleRank(access)
}

export function roleMatchesRouteAccess(role: AppRole, rule: RouteAccessRule) {
  if (rule.access === 'public') {
    return true
  }

  if (rule.access === 'signed-in') {
    return role !== 'guest'
  }

  if (rule.comparison === 'exact') {
    return role === rule.access
  }

  return getRoleRank(role) >= getRoleRank(rule.access)
}

export function matchesRouteRule(path: string, rule: RouteAccessRule) {
  if (rule.match === 'exact') {
    return path === rule.path
  }

  return path === rule.path || path.startsWith(`${rule.path}/`)
}

export function resolveRouteAccess(path: string) {
  return ROUTE_ACCESS_RULES.find(rule => matchesRouteRule(path, rule))
}

export function canAccessRoute(path: string, role: AppRole) {
  const rule = resolveRouteAccess(path)

  return !rule || roleMatchesRouteAccess(role, rule)
}
