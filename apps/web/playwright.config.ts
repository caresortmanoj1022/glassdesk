import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests run against a running dev stack with the seed data loaded:
 *   pnpm db:seed && pnpm dev   (then)   pnpm test:e2e
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  retries: 0,
  use: { baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3000', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'ipad', use: { ...devices['iPad (gen 7) landscape'], browserName: 'chromium' } },
  ],
});
