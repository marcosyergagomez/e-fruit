/**
 * Catalog with category + search filters. Callers: /catalog. API: GET /products, /categories.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
import Link from 'next/link';
import { ProductImage } from '@/components/product-image';
import { api, formatUnitPrice } from '@/lib/api';

export const dynamic = 'force-dynamic';

type Props = {
  searchParams: Promise<{ categoryId?: string; q?: string }>;
};

export default async function CatalogPage({ searchParams }: Props) {
  const params = await searchParams;
  const categoryId = params.categoryId?.trim() || undefined;
  const q = params.q?.trim() || undefined;

  let products: Awaited<ReturnType<typeof api.listPublishedProducts>>['items'] = [];
  let categories: Awaited<ReturnType<typeof api.listCategories>>['items'] = [];
  let total = 0;
  let error: string | null = null;

  try {
    const [productResult, categoryResult] = await Promise.all([
      api.listPublishedProducts({ pageSize: 50, categoryId, q }),
      api.listCategories(),
    ]);
    products = productResult.items;
    total = productResult.total;
    categories = categoryResult.items;
  } catch (err) {
    error = err instanceof Error ? err.message : 'No se pudo cargar el catálogo';
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <header className="mb-8">
        <p className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">Tienda</p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-tight">Catálogo</h1>
        <p className="mt-2 max-w-xl text-[color:var(--muted)]">
          {total} productos. Precio por unidad o por peso.
        </p>
      </header>

      <form className="mb-10 flex flex-wrap items-end gap-3" method="get">
        <label className="grid gap-1 text-sm">
          <span className="text-[color:var(--muted)]">Categoría</span>
          <select
            name="categoryId"
            defaultValue={categoryId ?? ''}
            className="min-w-[12rem] border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          >
            <option value="">Todas</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid min-w-[14rem] flex-1 gap-1 text-sm">
          <span className="text-[color:var(--muted)]">Buscar</span>
          <input
            name="q"
            defaultValue={q ?? ''}
            placeholder="Nombre o SKU"
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
        <button type="submit" className="bg-[color:var(--accent)] px-4 py-2 text-sm text-white">
          Filtrar
        </button>
        {categoryId || q ? (
          <Link href="/catalog" className="px-3 py-2 text-sm text-[color:var(--muted)] hover:underline">
            Limpiar
          </Link>
        ) : null}
      </form>

      {error ? (
        <div className="space-y-2" role="alert">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      ) : products.length === 0 ? (
        <p className="text-[color:var(--muted)]">No hay productos publicados.</p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product, index) => (
            <li key={product.id}>
              <Link
                href={`/catalog/${product.slug}`}
                className="group block overflow-hidden rounded-xl bg-white/70 shadow-sm ring-1 ring-black/5 transition hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--accent)]"
              >
                <div className="relative aspect-square overflow-hidden bg-[color:var(--background)]">
                  <ProductImage
                    src={product.imageUrl}
                    alt={product.name}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    priority={index < 3}
                    className="object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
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
                    <p className="text-xs text-[color:var(--muted)]">
                      Total de línea estimado al pesar
                    </p>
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
