import { test, expect } from '@playwright/test'

const ADMIN_ROUTES = [
  '/admin',
  '/admin/dashboard',
  '/admin/customers',
  '/admin/orders',
  '/admin/services',
  '/admin/racks',
  '/admin/ip-addresses',
  '/admin/billing',
  '/admin/audit-logs',
  '/admin/tickets',
  '/admin/catalog',
  '/admin/inventory',
]

const SETTINGS_ROUTES = [
  '/settings',
  '/settings/api-keys',
  '/settings/security',
  '/settings/integrations',
]

for (const path of ADMIN_ROUTES) {
  test(`admin route ${path} requires auth (redirects to /login)`, async ({ page }) => {
    await page.goto(path)
    await page.waitForURL(/\/login/, { timeout: 10000 })
    expect(page.url()).toContain('/login')
  })
}

for (const path of SETTINGS_ROUTES) {
  test(`settings route ${path} requires auth (redirects to /login)`, async ({ page }) => {
    await page.goto(path)
    await page.waitForURL(/\/login/, { timeout: 10000 })
    expect(page.url()).toContain('/login')
  })
}
