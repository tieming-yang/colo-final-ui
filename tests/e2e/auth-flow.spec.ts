import { test, expect } from '@playwright/test'

test('unauthenticated visit to /admin redirects to /login', async ({ page }) => {
  await page.goto('/admin')
  await page.waitForURL(/\/login/, { timeout: 10000 })
  expect(page.url()).toContain('/login')
})

test('unauthenticated visit to /customer redirects to /login', async ({ page }) => {
  await page.goto('/customer')
  await page.waitForURL(/\/login/, { timeout: 10000 })
  expect(page.url()).toContain('/login')
})

test('unauthenticated visit to /settings redirects to /login', async ({ page }) => {
  await page.goto('/settings')
  await page.waitForURL(/\/login/, { timeout: 10000 })
  expect(page.url()).toContain('/login')
})

test('login page renders form with email + password inputs', async ({ page }) => {
  await page.goto('/login')
  await expect(page.locator('input[type=email]')).toBeVisible({ timeout: 10000 })
  await expect(page.locator('input[type=password]')).toBeVisible({ timeout: 10000 })
})

test('login page renders Sign in heading', async ({ page }) => {
  await page.goto('/login')
  await expect(page.getByRole('heading', { name: /sign in/i })).toBeVisible({ timeout: 10000 })
})

test('signup page renders form with name + email + password inputs', async ({ page }) => {
  await page.goto('/signup')
  await expect(page.locator('input[type=text]')).toBeVisible({ timeout: 10000 })
  await expect(page.locator('input[type=email]')).toBeVisible({ timeout: 10000 })
  await expect(page.locator('input[type=password]')).toBeVisible({ timeout: 10000 })
})

test('pricing page is publicly accessible', async ({ page }) => {
  await page.goto('/pricing')
  await page.waitForLoadState('domcontentloaded')
  expect(page.url()).toContain('/pricing')
})

test('order page is publicly accessible', async ({ page }) => {
  await page.goto('/order')
  await page.waitForLoadState('domcontentloaded')
  expect(page.url()).toContain('/order')
})
