export interface CustomerNavItem {
  id: string
  label: string
  to: string
  icon: string
  match: 'exact' | 'prefix'
}

export interface CustomerNavSection {
  id: string
  label: string
  items: CustomerNavItem[]
}

export const CUSTOMER_SIDEBAR_SECTIONS: CustomerNavSection[] = [
  {
    id: 'workspace',
    label: 'Workspace',
    items: [
      { id: 'dashboard', label: 'Dashboard', to: '/customer/dashboard', icon: 'i-lucide-layout-dashboard', match: 'exact' },
      { id: 'orders', label: 'Orders', to: '/customer/orders', icon: 'i-lucide-clipboard-list', match: 'exact' },
      { id: 'services', label: 'Services', to: '/customer/services', icon: 'i-lucide-server', match: 'prefix' }
    ]
  },
  {
    id: 'support',
    label: 'Support',
    items: [
      { id: 'tickets', label: 'Tickets', to: '/customer/tickets', icon: 'i-lucide-life-buoy', match: 'prefix' },
      { id: 'billing', label: 'Billing', to: '/customer/billing', icon: 'i-lucide-receipt', match: 'prefix' }
    ]
  },
  {
    id: 'account',
    label: 'Account',
    items: [
      { id: 'profile', label: 'Profile', to: '/customer/profile', icon: 'i-lucide-user-round', match: 'exact' },
      { id: 'security', label: 'Security', to: '/customer/security', icon: 'i-lucide-shield-check', match: 'exact' },
      { id: 'notifications', label: 'Notifications', to: '/customer/notifications', icon: 'i-lucide-bell', match: 'exact' }
    ]
  }
]

export function isCustomerNavItemActive(item: CustomerNavItem, path: string) {
  if (item.match === 'exact') {
    return path === item.to
  }

  return path === item.to || path.startsWith(`${item.to}/`)
}

export function getCustomerPageTitle(path: string) {
  for (const section of CUSTOMER_SIDEBAR_SECTIONS) {
    for (const item of section.items) {
      if (isCustomerNavItemActive(item, path)) {
        return item.label
      }
    }
  }

  if (path === '/customer/tickets/new') {
    return 'New Ticket'
  }

  if (path.startsWith('/customer/services/')) {
    return 'Service Detail'
  }

  if (path.startsWith('/customer/billing/invoices/')) {
    return 'Invoice Detail'
  }

  return 'Customer Workspace'
}
