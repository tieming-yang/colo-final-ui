export function stripVersionPrefix(path: string) {
  const normalized = path || '/'
  const unversioned = normalized.replace(/^\/v[0-9]+/, '')

  return unversioned || '/'
}

function resolveVersionContextPath(currentPath?: string) {
  if (currentPath) {
    return currentPath
  }

  if (import.meta.client && typeof window !== 'undefined') {
    return window.location.pathname || '/'
  }

  try {
    return useRoute().path
  } catch {
    return '/'
  }
}

export function versionPath(path: string, currentPath?: string) {
  const versionMatch = resolveVersionContextPath(currentPath).match(/^\/v[0-9]+/)
  const version = versionMatch ? versionMatch[0] : ''

  if (/^\/v[0-9]+(\/|$)/.test(path)) {
    return path
  }

  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${version}${normalized === '/' ? '' : normalized}`
}
