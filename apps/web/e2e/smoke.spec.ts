/**
 * Smoke E2E: home + catalog when API is healthy.
 * Callers: playwright via apps/web test:e2e.
 * Checks GET {API}/health; skips if unhealthy (no CI fail without Postgres).
 * User: "one test marked to skip if API unhealthy" / "Prefer adding playwright to apps/web".
 */
import { test, expect } from '@playwright/test';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

async function isApiHealthy(): Promise<boolean> {
  try {
    const res = await fetch(`${apiUrl}/health`, { signal: AbortSignal.timeout(2000) });
    if (!res.ok) return false;
    const body = (await res.json()) as { status?: string };
    return body.status === 'ok';
  } catch {
    return false;
  }
}

test.describe('storefront smoke', () => {
  test('home and catalog load when API is healthy', async ({ page }) => {
    test.skip(!(await isApiHealthy()), `API unhealthy at ${apiUrl}/health — skip local smoke`);

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'e-fruit' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Navegación de tienda' })).toBeVisible();

    await page.getByRole('link', { name: 'Catálogo' }).click();
    await expect(page.getByRole('heading', { name: 'Catálogo' })).toBeVisible();
  });
});
