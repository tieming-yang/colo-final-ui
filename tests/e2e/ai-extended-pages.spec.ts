import { test, expect } from '@playwright/test'

test('admin Catalog page returns 200 and is auth-gated', async ({ page, request }) => {
  const r = await request.get('/admin/catalog')
  expect(r.status()).toBe(200)
  await page.goto('/admin/catalog')
  await page.waitForURL(/\/login/, { timeout: 10000 })
  expect(page.url()).toContain('/login')
})

test('admin Inventory page returns 200 and is auth-gated', async ({ page, request }) => {
  const r = await request.get('/admin/inventory')
  expect(r.status()).toBe(200)
  await page.goto('/admin/inventory')
  await page.waitForURL(/\/login/, { timeout: 10000 })
  expect(page.url()).toContain('/login')
})

test('order page renders Start order flow heading', async ({ page }) => {
  await page.goto('/order')
  // order.vue shows "Start order flow" as the h1
  await expect(page.getByRole('heading', { name: /start order flow/i })).toBeVisible({ timeout: 10000 })
})

test('order page renders management plan selection buttons', async ({ page }) => {
  await page.goto('/order')
  // order.vue shows a "Management plan" card with plan selection buttons
  await expect(page.getByText('Management plan').first()).toBeVisible({ timeout: 10000 })
})

test('admin/catalog route has redirect param pointing to /admin/catalog', async ({ page }) => {
  await page.goto('/admin/catalog')
  await page.waitForURL(/\/login/, { timeout: 10000 })
  // The redirect param may be encoded or unencoded depending on the router
  const url = page.url()
  expect(url.includes('redirect=%2Fadmin%2Fcatalog') || url.includes('redirect=/admin/catalog')).toBe(true)
})

test('admin/inventory route has redirect param pointing to /admin/inventory', async ({ page }) => {
  await page.goto('/admin/inventory')
  await page.waitForURL(/\/login/, { timeout: 10000 })
  // The redirect param may be encoded or unencoded depending on the router
  const url = page.url()
  expect(url.includes('redirect=%2Fadmin%2Finventory') || url.includes('redirect=/admin/inventory')).toBe(true)
})
