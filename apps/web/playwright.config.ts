/**
 * Playwright config for local smoke E2E (Phase 1C).
 * Callers: `pnpm --filter @e-fruit/web test:e2e` / root `pnpm test:e2e`.
 * Skips when API unhealthy — not required in CI without Postgres.
 * User: "Prefer adding playwright to apps/web with one test marked to skip if API unhealthy."
 */
import { defineConfig, devices } from '@playwright/test';

const webBase = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: webBase,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
