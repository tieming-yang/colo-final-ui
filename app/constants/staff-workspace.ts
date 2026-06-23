export interface WorkspaceNavItem {
  id: string
  label: string
  to: string
  icon: string
  match: 'exact' | 'prefix'
}

export interface WorkspaceNavSection {
  id: string
  label: string
  items: WorkspaceNavItem[]
}

export const ADMIN_SIDEBAR_SECTIONS: WorkspaceNavSection[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', to: '/admin/dashboard', icon: 'i-lucide-layout-dashboard', match: 'exact' },
      { id: 'customers', label: 'Customers', to: '/admin/customers', icon: 'i-lucide-building-2', match: 'prefix' },
      { id: 'orders', label: 'Orders', to: '/admin/orders', icon: 'i-lucide-clipboard-list', match: 'prefix' },
      { id: 'catalog', label: 'Catalog', to: '/admin/catalog', icon: 'i-lucide-package', match: 'exact' },
      { id: 'services', label: 'Services', to: '/admin/services', icon: 'i-lucide-server', match: 'prefix' }
    ]
  },
  {
    id: 'operations',
    label: 'Operations',
    items: [
      { id: 'tickets', label: 'Tickets', to: '/admin/tickets', icon: 'i-lucide-life-buoy', match: 'prefix' },
      { id: 'billing', label: 'Billing', to: '/admin/billing', icon: 'i-lucide-receipt', match: 'exact' },
      { id: 'racks', label: 'Racks', to: '/admin/racks', icon: 'i-lucide-container', match: 'prefix' },
      { id: 'inventory', label: 'Inventory', to: '/admin/inventory', icon: 'i-lucide-server-cog', match: 'exact' },
      { id: 'ip-addresses', label: 'IP Addresses', to: '/admin/ip-addresses', icon: 'i-lucide-network', match: 'exact' }
    ]
  },
  {
    id: 'governance',
    label: 'Governance',
    items: [
      { id: 'audit-logs', label: 'Audit Logs', to: '/admin/audit-logs', icon: 'i-lucide-scroll-text', match: 'exact' }
    ]
  }
]

export const SETTINGS_SIDEBAR_SECTIONS: WorkspaceNavSection[] = [
  {
    id: 'platform',
    label: 'Platform',
    items: [
      { id: 'settings', label: 'Dashboard', to: '/settings', icon: 'i-lucide-sliders-horizontal', match: 'exact' },
      { id: 'api-keys', label: 'API Keys', to: '/settings/api-keys', icon: 'i-lucide-key-round', match: 'exact' },
      { id: 'integrations', label: 'Integrations', to: '/settings/integrations', icon: 'i-lucide-plug-zap', match: 'exact' },
      { id: 'cron-jobs', label: 'Cron Jobs', to: '/settings/cron-jobs', icon: 'i-lucide-alarm-clock-check', match: 'exact' }
    ]
  },
  {
    id: 'resilience',
    label: 'Resilience',
    items: [
      { id: 'backups', label: 'Backups', to: '/settings/backups', icon: 'i-lucide-database-backup', match: 'exact' },
      { id: 'roles', label: 'Roles', to: '/settings/roles', icon: 'i-lucide-badge-check', match: 'exact' },
      { id: 'security', label: 'Security', to: '/settings/security', icon: 'i-lucide-shield-check', match: 'exact' },
      { id: 'system-logs', label: 'System Logs', to: '/settings/system-logs', icon: 'i-lucide-file-terminal', match: 'exact' }
    ]
  }
]

export function isWorkspaceNavItemActive(item: WorkspaceNavItem, path: string) {
  if (item.match === 'exact') {
    return path === item.to
  }

  return path === item.to || path.startsWith(`${item.to}/`)
}

function getPageTitle(path: string, sections: WorkspaceNavSection[], fallback: string) {
  for (const section of sections) {
    for (const item of section.items) {
      if (isWorkspaceNavItemActive(item, path)) {
        return item.label
      }
    }
  }

  return fallback
}

export function getAdminPageTitle(path: string) {
  if (path.startsWith('/admin/customers/')) {
    return 'Customer Detail'
  }

  if (path.startsWith('/admin/orders/')) {
    return 'Order Detail'
  }

  if (path.startsWith('/admin/services/')) {
    return 'Service Detail'
  }

  if (path.startsWith('/admin/racks/')) {
    return 'Rack Detail'
  }

  return getPageTitle(path, ADMIN_SIDEBAR_SECTIONS, 'Internal Workspace')
}

export function getSettingsPageTitle(path: string) {
  return getPageTitle(path, SETTINGS_SIDEBAR_SECTIONS, 'System Settings')
}
