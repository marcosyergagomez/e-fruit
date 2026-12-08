import Link from 'next/link';
import { api, formatUnitPrice } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function CatalogPage() {
  let products: Awaited<ReturnType<typeof api.listPublishedProducts>>['items'] = [];
  let error: string | null = null;

  try {
    const result = await api.listPublishedProducts();
    products = result.items;
  } catch (err) {
    error = err instanceof Error ? err.message : 'No se pudo cargar el catálogo';
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <header className="mb-10">
        <p className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">Tienda</p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-tight">
          Catálogo
        </h1>
        <p className="mt-2 max-w-xl text-[color:var(--muted)]">
          Productos publicados. Precio por unidad o por peso (€/ud vs €/kg).
        </p>
      </header>

      {error ? (
        <div className="space-y-2" role="alert">
          <p className="text-sm text-red-800">{error}</p>
          <p className="text-sm text-[color:var(--muted)]">
            ¿Está la API en marcha (`pnpm dev`) y PostgreSQL migrado + seed?
          </p>
        </div>
      ) : products.length === 0 ? (
        <div className="space-y-2">
          <p className="text-[color:var(--muted)]">No hay productos publicados todavía.</p>
          <p className="text-sm text-[color:var(--muted)]">
            Ejecuta <code className="text-[color:var(--foreground)]">pnpm db:seed</code> o importa
            un CSV desde{' '}
            <Link
              href="/admin/import"
              className="text-[color:var(--accent)] underline-offset-4 hover:underline"
            >
              Admin → Importar
            </Link>
            .
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-[color:var(--muted)]/20">
          {products.map((product) => (
            <li key={product.id} className="py-5">
              <Link
                href={`/catalog/${product.slug}`}
                className="group flex flex-wrap items-baseline justify-between gap-3"
              >
                <div>
                  <h2 className="text-xl font-medium group-hover:text-[color:var(--accent)]">
                    {product.name}
                  </h2>
                  <p className="mt-1 text-sm text-[color:var(--muted)]">
                    {product.saleMode === 'WEIGHT' ? 'Por peso' : 'Por unidad'} ·{' '}
                    {product.unitLabel}
                    {product.category ? ` · ${product.category.name}` : ''}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatUnitPrice(product)}</p>
                  {product.saleMode === 'WEIGHT' ? (
                    <p className="text-xs text-[color:var(--muted)]">precio estimado</p>
                  ) : null}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
