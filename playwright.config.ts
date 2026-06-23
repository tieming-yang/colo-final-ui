import { fileURLToPath } from 'node:url'
import { defineConfig, devices } from '@playwright/test'
import type { ConfigOptions } from '@nuxt/test-utils/playwright'

export default defineConfig<ConfigOptions>({
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'list',
  use: {
    trace: 'on-first-retry',
  },
  projects: [
    // Nuxt-integrated tests (spin up local Nuxt server via @nuxt/test-utils)
    {
      name: 'nuxt',
      testDir: './tests',
      testIgnore: '**/e2e/**',
      use: {
        ...devices['Desktop Chrome'],
        nuxt: {
          rootDir: fileURLToPath(new URL('.', import.meta.url)),
        },
      },
    },
    // Live e2e tests — run against .241 (or PLAYWRIGHT_BASE_URL env override)
    {
      name: 'live-e2e',
      testDir: './tests/e2e',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://192.168.0.241',
      },
    },
  ],
})
