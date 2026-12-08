/**
 * Playwright config for smoke E2E (local + CI job).
 * Callers: `pnpm --filter @e-fruit/web test:e2e` / root `pnpm test:e2e` / GitHub Actions e2e.
 * Local skips if API unhealthy; CI fails hard (see smoke.spec.ts).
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
