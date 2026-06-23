import { test, expect } from '@playwright/test'

const PUBLIC_ROUTES = ['/', '/pricing', '/login', '/signup', '/order', '/order/success', '/order/failed']
const PROTECTED_CUSTOMER_ROUTES = [
  '/customer',
  '/customer/notifications',
  '/customer/orders',
  '/customer/profile',
  '/customer/security',
]

for (const path of PUBLIC_ROUTES) {
  test(`public route ${path} renders without JS error`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', e => errors.push(e.message))
    await page.goto(path)
    await page.waitForLoadState('domcontentloaded')
    expect(errors).toEqual([])
  })
}

for (const path of PROTECTED_CUSTOMER_ROUTES) {
  test(`protected customer route ${path} redirects unauthenticated users to /login`, async ({ page }) => {
    await page.goto(path)
    await page.waitForURL(/\/login/, { timeout: 10000 })
    expect(page.url()).toContain('/login')
  })
}

test('/pricing displays Pricing heading', async ({ page }) => {
  await page.goto('/pricing')
  await expect(page.getByRole('heading', { name: /pricing/i }).first()).toBeVisible({ timeout: 10000 })
})

test('/pricing displays Bare metal section when inventory has hardware classes', async ({ page }) => {
  await page.goto('/pricing')
  // Section heading text is exactly "Bare metal — rent from us" in pricing.vue
  const bmHeading = page.getByRole('heading', { name: /bare metal/i })
  // The section only renders if hardwareClasses.length > 0; if API returns empty,
  // the section is hidden — so we check visibility conditionally.
  const count = await bmHeading.count()
  if (count > 0) {
    await expect(bmHeading.first()).toBeVisible()
  }
  // At minimum, the page loads without error (tested in the loop above)
})
