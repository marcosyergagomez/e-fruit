import Image from 'next/image';
import Link from 'next/link';
import { api, formatUnitPrice } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function CatalogPage() {
  let products: Awaited<ReturnType<typeof api.listPublishedProducts>>['items'] = [];
  let error: string | null = null;

  try {
    const result = await api.listPublishedProducts({ pageSize: 50 });
    products = result.items;
  } catch (err) {
    error = err instanceof Error ? err.message : 'No se pudo cargar el catálogo';
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <header className="mb-10">
        <p className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">Tienda</p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-tight">Catálogo</h1>
        <p className="mt-2 max-w-xl text-[color:var(--muted)]">
          {products.length} frutas frescas con foto. Precio por unidad o por peso.
        </p>
      </header>

      {error ? (
        <div className="space-y-2" role="alert">
          <p className="text-sm text-red-800">{error}</p>
          <p className="text-sm text-[color:var(--muted)]">
            API en marcha, PostgreSQL migrado y seed ejecutado?
          </p>
        </div>
      ) : products.length === 0 ? (
        <p className="text-[color:var(--muted)]">
          No hay productos. Ejecuta <code>pnpm db:seed</code>.
        </p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <li key={product.id}>
              <Link
                href={`/catalog/${product.slug}`}
                className="group block overflow-hidden rounded-xl bg-white/70 shadow-sm ring-1 ring-black/5 transition hover:shadow-md"
              >
                <div className="relative aspect-square overflow-hidden bg-[color:var(--background)]">
                  {product.imageUrl ? (
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-[color:var(--muted)]">
                      Sin foto
                    </div>
                  )}
                </div>
                <div className="space-y-1 p-4">
                  <h2 className="text-lg font-medium group-hover:text-[color:var(--accent)]">
                    {product.name}
                  </h2>
                  <p className="text-sm text-[color:var(--muted)]">
                    {product.saleMode === 'WEIGHT' ? 'Por peso' : 'Por unidad'}
                    {product.category ? ` · ${product.category.name}` : ''}
                  </p>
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
