/**
 * Catalog with category/saleMode chips + search. Callers: /catalog.
 * API: GET /products (saleMode, sort=featured), /categories.
 * User: "Aplica correcciones TODO esto"
 */
import Link from 'next/link';
import type { SaleMode } from '@e-fruit/shared';
import { CatalogProductCard } from '@/components/catalog-product-card';
import { api } from '@/lib/api';

export const dynamic = 'force-dynamic';

type Props = {
  searchParams: Promise<{ categoryId?: string; q?: string; saleMode?: string }>;
};

function chipClass(active: boolean): string {
  return active
    ? 'bg-[color:var(--accent)] px-3 py-1.5 text-sm text-white'
    : 'border border-[color:var(--muted)]/30 bg-white/70 px-3 py-1.5 text-sm text-[color:var(--foreground)] hover:border-[color:var(--accent)]';
}

function buildQuery(parts: {
  categoryId?: string;
  q?: string;
  saleMode?: string;
}): string {
  const params = new URLSearchParams();
  if (parts.categoryId) params.set('categoryId', parts.categoryId);
  if (parts.q) params.set('q', parts.q);
  if (parts.saleMode) params.set('saleMode', parts.saleMode);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export default async function CatalogPage({ searchParams }: Props) {
  const params = await searchParams;
  const categoryId = params.categoryId?.trim() || undefined;
  const q = params.q?.trim() || undefined;
  const saleModeRaw = params.saleMode?.trim();
  const saleMode: SaleMode | undefined =
    saleModeRaw === 'UNIT' || saleModeRaw === 'WEIGHT' ? saleModeRaw : undefined;

  let products: Awaited<ReturnType<typeof api.listPublishedProducts>>['items'] = [];
  let categories: Awaited<ReturnType<typeof api.listCategories>>['items'] = [];
  let total = 0;
  let error: string | null = null;

  try {
    const [productResult, categoryResult] = await Promise.all([
      api.listPublishedProducts({
        pageSize: 50,
        categoryId,
        q,
        saleMode,
        sort: 'featured',
      }),
      api.listCategories(),
    ]);
    products = productResult.items;
    total = productResult.total;
    categories = categoryResult.items;
  } catch (err) {
    error = err instanceof Error ? err.message : 'No se pudo cargar el catálogo';
  }

  const hasFilters = Boolean(categoryId || q || saleMode);

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <header className="mb-8">
        <p className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">Tienda</p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-tight">Catálogo</h1>
        <p className="mt-2 max-w-xl text-[color:var(--muted)]">
          {total} productos. Precio por unidad o por peso.
        </p>
      </header>

      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Categorías">
        <Link
          href={`/catalog${buildQuery({ q, saleMode })}`}
          className={chipClass(!categoryId)}
        >
          Todas
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/catalog${buildQuery({ categoryId: cat.id, q, saleMode })}`}
            className={chipClass(categoryId === cat.id)}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Modo de venta">
        <Link
          href={`/catalog${buildQuery({ categoryId, q })}`}
          className={chipClass(!saleMode)}
        >
          Todos
        </Link>
        <Link
          href={`/catalog${buildQuery({ categoryId, q, saleMode: 'UNIT' })}`}
          className={chipClass(saleMode === 'UNIT')}
        >
          Por unidad
        </Link>
        <Link
          href={`/catalog${buildQuery({ categoryId, q, saleMode: 'WEIGHT' })}`}
          className={chipClass(saleMode === 'WEIGHT')}
        >
          Por peso
        </Link>
      </div>

      <form className="mb-10" method="get" role="search">
        {categoryId ? <input type="hidden" name="categoryId" value={categoryId} /> : null}
        {saleMode ? <input type="hidden" name="saleMode" value={saleMode} /> : null}
        <label className="grid max-w-md gap-1 text-sm">
          <span className="sr-only">Buscar</span>
          <input
            name="q"
            defaultValue={q ?? ''}
            placeholder="Buscar fruta…"
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
      </form>

      {error ? (
        <div className="space-y-2" role="alert">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      ) : products.length === 0 ? (
        <div className="space-y-4">
          <p className="text-lg text-[color:var(--muted)]">No encontramos eso</p>
          <div className="flex flex-wrap gap-3">
            {hasFilters ? (
              <Link
                href="/catalog"
                className="bg-[color:var(--accent)] px-4 py-2 text-sm text-white"
              >
                Limpiar filtros
              </Link>
            ) : null}
            <Link
              href="/catalog"
              className="text-sm text-[color:var(--accent)] underline-offset-4 hover:underline"
            >
              Ver catálogo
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
