import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests run against a dev stack on their own database (never the everyday or demo one):
 *   pnpm e2e:db   (once, or to start fresh)
 *   pnpm dev:e2e  (then, in another terminal)   pnpm test:e2e
 * global-setup.ts refuses to run against any other database.
 */
export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.ts',
  timeout: 30_000,
  retries: 0,
  use: { baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3000', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'ipad', use: { ...devices['iPad (gen 7) landscape'], browserName: 'chromium' } },
  ],
});
