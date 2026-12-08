/**
 * Smoke E2E: home + catalog + happy checkout when API is healthy.
 * Local: skips if API unhealthy. CI / E2E_REQUIRE_API=1: fails hard instead of skip.
 */
import { test, expect } from '@playwright/test';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
const requireApi = process.env.CI === 'true' || process.env.E2E_REQUIRE_API === '1';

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

async function ensureApiReady(): Promise<void> {
  const ok = await isApiHealthy();
  if (ok) return;
  if (requireApi) {
    throw new Error(`API unhealthy at ${apiUrl}/health — required in CI`);
  }
  test.skip(true, `API unhealthy at ${apiUrl}/health — skip local smoke`);
}

test.describe('storefront smoke', () => {
  test('home and catalog load when API is healthy', async ({ page }) => {
    await ensureApiReady();

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'e-fruit' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Navegación de tienda' })).toBeVisible();

    // Hero CTA only — footer also has "Ver catálogo" (Playwright strict mode).
    await page.locator('section').getByRole('link', { name: 'Ver catálogo' }).click();
    await expect(page.getByRole('heading', { name: 'Catálogo' })).toBeVisible();
  });

  test('happy path add to cart and checkout when catalog has products', async ({ page }) => {
    await ensureApiReady();

    await page.goto('/catalog');
    await expect(page.getByRole('heading', { name: 'Catálogo' })).toBeVisible();

    const firstProduct = page.locator('main ul li a').first();
    if ((await firstProduct.count()) === 0) {
      if (requireApi) {
        throw new Error('No catalog products — seed required in CI');
      }
      test.skip(true, 'No catalog products — seed required');
    }

    await firstProduct.click();
    const addButton = page.getByRole('button', { name: 'Añadir a la cesta' });
    if (!(await addButton.isEnabled())) {
      if (requireApi) {
        throw new Error('First catalog product has no sellable stock');
      }
      test.skip(true, 'First catalog product has no sellable stock');
    }
    await addButton.click();
    // Toast CTA (nav cart is a link with money total).
    await page.getByRole('status').getByRole('link', { name: 'Ver cesta' }).click();
    await expect(page.getByRole('heading', { name: 'Cesta' })).toBeVisible();

    await page.getByRole('link', { name: 'Ir al checkout' }).first().click();
    await page.getByLabel('Email (invitado)').fill('e2e@example.com');
    await page.getByRole('button', { name: 'Confirmar pedido' }).first().click();
    await expect(page.getByRole('heading', { name: /Pedido EF-/ })).toBeVisible({
      timeout: 15_000,
    });
  });
});
