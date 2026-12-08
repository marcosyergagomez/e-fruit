/**
 * Localized catalog view (header, chips, search, grid). Caller: (shop)/catalog/page.tsx.
 * Server page fetches data; this client component only renders it with i18n.
 * User: "Prefer one client CatalogClient.tsx that takes products, categories, filters."
 */
'use client';

import Link from 'next/link';
import type { SaleMode } from '@e-fruit/shared';
import { CatalogProductCard } from '@/components/catalog-product-card';
import { useLocale } from '@/components/locale-provider';
import type { CategoryDto, ProductDto } from '@/lib/api';
import { pickLocalized } from '@/lib/i18n';

export type CatalogFilters = {
  categoryId?: string;
  q?: string;
  saleMode?: SaleMode;
};

type Props = {
  products: ProductDto[];
  categories: CategoryDto[];
  total: number;
  filters: CatalogFilters;
  /** API error message if the fetch failed ('' = unknown error, falls back to t.errCatalogLoad). */
  error: string | null;
};

function chipClass(active: boolean): string {
  return active
    ? 'bg-[color:var(--accent)] px-3 py-1.5 text-sm text-white'
    : 'border border-[color:var(--muted)]/30 bg-white/70 px-3 py-1.5 text-sm text-[color:var(--foreground)] hover:border-[color:var(--accent)]';
}

function buildQuery(parts: CatalogFilters): string {
  const params = new URLSearchParams();
  if (parts.categoryId) params.set('categoryId', parts.categoryId);
  if (parts.q) params.set('q', parts.q);
  if (parts.saleMode) params.set('saleMode', parts.saleMode);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export function CatalogClient({ products, categories, total, filters, error }: Props) {
  const { t, locale } = useLocale();
  const { categoryId, q, saleMode } = filters;
  const hasFilters = Boolean(categoryId || q || saleMode);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-6 sm:mb-8">
        <p className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">{t.shop}</p>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight sm:text-4xl">
          {t.catalog}
        </h1>
        <p className="mt-2 max-w-xl text-[color:var(--muted)]">{t.productsCount(total)}</p>
      </header>

      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label={t.categoriesLabel}>
        <Link href={`/catalog${buildQuery({ q, saleMode })}`} className={chipClass(!categoryId)}>
          {t.allCategories}
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/catalog${buildQuery({ categoryId: cat.id, q, saleMode })}`}
            className={chipClass(categoryId === cat.id)}
          >
            {pickLocalized(locale, cat.name, cat.nameEn)}
          </Link>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label={t.saleModeLabel}>
        <Link href={`/catalog${buildQuery({ categoryId, q })}`} className={chipClass(!saleMode)}>
          {t.allModes}
        </Link>
        <Link
          href={`/catalog${buildQuery({ categoryId, q, saleMode: 'UNIT' })}`}
          className={chipClass(saleMode === 'UNIT')}
        >
          {t.byUnit}
        </Link>
        <Link
          href={`/catalog${buildQuery({ categoryId, q, saleMode: 'WEIGHT' })}`}
          className={chipClass(saleMode === 'WEIGHT')}
        >
          {t.byWeight}
        </Link>
      </div>

      <form className="mb-8 sm:mb-10" method="get" role="search">
        {categoryId ? <input type="hidden" name="categoryId" value={categoryId} /> : null}
        {saleMode ? <input type="hidden" name="saleMode" value={saleMode} /> : null}
        <label className="grid max-w-md gap-1 text-sm">
          <span className="sr-only">{t.search}</span>
          <input
            name="q"
            defaultValue={q ?? ''}
            placeholder={t.searchPlaceholder}
            className="w-full border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
      </form>

      {error !== null ? (
        <div className="space-y-2" role="alert">
          <p className="text-sm text-red-800">{error || t.errCatalogLoad}</p>
        </div>
      ) : products.length === 0 ? (
        <div className="space-y-4">
          <p className="text-lg text-[color:var(--muted)]">{t.noResults}</p>
          <div className="flex flex-wrap gap-3">
            {hasFilters ? (
              <Link
                href="/catalog"
                className="bg-[color:var(--accent)] px-4 py-2 text-sm text-white"
              >
                {t.clearFilters}
              </Link>
            ) : null}
            <Link
              href="/catalog"
              className="text-sm text-[color:var(--accent)] underline-offset-4 hover:underline"
            >
              {t.seeCatalog}
            </Link>
          </div>
        </div>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product, index) => (
            <li key={product.id}>
              <CatalogProductCard product={product} priority={index < 3} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
