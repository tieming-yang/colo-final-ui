import type { Page } from '@playwright/test'
import { expect, test } from '@nuxt/test-utils/playwright'

async function setRole(
  page: Page,
  goto: (path: string, options?: { waitUntil?: 'hydration' }) => Promise<void>,
  role: 'employee' | 'sysadmin'
) {
  await goto('/', { waitUntil: 'hydration' })
  await page.evaluate((nextRole: string) => {
    document.cookie = `coloagents-role=${nextRole}; path=/`
  }, role)
}

test('v1 admin routes use the staff overlay chat and keep navigation versioned', async ({ page, goto }) => {
  await setRole(page, goto, 'employee')
  await goto('/v1/admin/dashboard', { waitUntil: 'hydration' })

  await expect(page).toHaveURL(/\/v1\/admin\/dashboard$/)
  await expect(page.getByLabel('Ask workspace assistant').first()).toBeVisible()

  await page.getByLabel('Ask workspace assistant').first().click()

  const overlay = page.locator('[data-testid="v1-staff-overlay-panel"]')

  await expect(overlay.getByRole('button', { name: 'Close workspace assistant' })).toBeVisible()
  await expect(overlay.getByText('Internal queue')).toBeVisible()
  await overlay.getByRole('button', { name: /^Summarize queue$/ }).first().click()
  await expect(overlay.getByText('Internal queue')).toHaveCount(0)
  await overlay.getByRole('button', { name: /^Explain invoice variance$/ }).first().click()
  await expect(overlay.getByText('Billing review')).toBeVisible()
  await overlay.getByRole('button', { name: /^Explain invoice variance$/ }).first().click()
  await expect(overlay.getByText('Billing review')).toHaveCount(0)

  await page.locator('[data-testid="v1-staff-overlay-backdrop"]').click({ position: { x: 8, y: 8 } })
  await expect(page.getByRole('button', { name: 'Close workspace assistant' })).toHaveCount(0)

  await page.getByLabel('Ask workspace assistant').first().click()
  await overlay.getByRole('button', { name: /Review approvals/i }).click()
  const openOrdersAction = overlay.locator('main').getByRole('button', { name: /^Open orders$/ })

  await expect(openOrdersAction).toBeVisible()
  await openOrdersAction.click()

  await expect(page).toHaveURL(/\/v1\/admin\/orders$/)
  await expect(page.getByRole('button', { name: 'Close workspace assistant' })).toHaveCount(0)

  await page.getByLabel('Open workspace navigation').first().click()
  await page.locator('aside').getByRole('button', { name: 'Customers' }).click()
  await expect(page).toHaveURL(/\/v1\/admin\/customers$/)
})

test('v1 admin detail routes load with the v1 shell', async ({ page, goto }) => {
  await setRole(page, goto, 'employee')

  await goto('/v1/admin/customers/northstar-labs', { waitUntil: 'hydration' })
  await expect(page).toHaveURL(/\/v1\/admin\/customers\/northstar-labs$/)
  await expect(page.getByRole('heading', { name: 'Northstar Labs' })).toBeVisible()
  await expect(page.getByLabel('Ask workspace assistant').first()).toBeVisible()

  await goto('/v1/admin/orders/COLO-1048', { waitUntil: 'hydration' })
  await expect(page).toHaveURL(/\/v1\/admin\/orders\/COLO-1048$/)
  await expect(page.getByRole('heading', { name: 'COLO-1048' })).toBeVisible()
  await expect(page.getByLabel('Ask workspace assistant').first()).toBeVisible()
})

test('v1 settings routes use the staff overlay chat and keep navigation versioned', async ({ page, goto }) => {
  await setRole(page, goto, 'sysadmin')
  await goto('/v1/settings', { waitUntil: 'hydration' })

  await expect(page).toHaveURL(/\/v1\/settings$/)
  await expect(page.getByLabel('Ask workspace assistant').first()).toBeVisible()

  await page.getByLabel('Ask workspace assistant').first().click()

  const overlay = page.locator('[data-testid="v1-staff-overlay-panel"]')

  await expect(overlay.getByText('Platform watch')).toBeVisible()
  await overlay.getByRole('button', { name: /^Check platform health$/ }).first().click()
  await expect(overlay.getByText('Platform watch')).toHaveCount(0)
  await overlay.getByRole('button', { name: /^Review security posture$/ }).first().click()
  await expect(overlay.getByText('Security review')).toBeVisible()

  await page.locator('[data-testid="v1-staff-overlay-backdrop"]').click({ position: { x: 8, y: 8 } })
  await expect(page.getByRole('button', { name: 'Close workspace assistant' })).toHaveCount(0)

  await page.getByLabel('Open workspace navigation').first().click()
  await page.locator('aside').getByRole('button', { name: 'API Keys' }).click()
  await expect(page).toHaveURL(/\/v1\/settings\/api-keys$/)

  await goto('/v1/settings/api-keys', { waitUntil: 'hydration' })
  await expect(page).toHaveURL(/\/v1\/settings\/api-keys$/)
  await expect(page.getByText('Rotate').first()).toBeVisible()
})
