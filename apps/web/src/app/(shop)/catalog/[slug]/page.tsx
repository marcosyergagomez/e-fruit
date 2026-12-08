import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AddToCartButton } from '@/components/add-to-cart-button';
import { api, formatUnitPrice } from '@/lib/api';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;

  let product: Awaited<ReturnType<typeof api.getProductBySlug>> | null = null;
  try {
    product = await api.getProductBySlug(slug);
  } catch {
    notFound();
  }

  if (!product) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <header>
        <p className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">
          {product.category?.name ?? 'Producto'}
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl tracking-tight">
          {product.name}
        </h1>
        <p className="mt-3">
          <Link
            href="/catalog"
            className="text-sm text-[color:var(--accent)] underline-offset-4 hover:underline"
          >
            ← Volver al catálogo
          </Link>
        </p>
      </header>

      <dl className="mt-8 grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-[color:var(--muted)]">Precio</dt>
          <dd className="text-lg font-medium">{formatUnitPrice(product)}</dd>
          {product.saleMode === 'WEIGHT' ? (
            <dd className="text-xs text-[color:var(--muted)]">
              Precio estimado; el peso final puede ajustarse al preparar el pedido.
            </dd>
          ) : null}
        </div>
        <div>
          <dt className="text-[color:var(--muted)]">Modo de venta</dt>
          <dd>{product.saleMode === 'WEIGHT' ? 'Por peso' : 'Por unidad'}</dd>
        </div>
        <div>
          <dt className="text-[color:var(--muted)]">Unidad</dt>
          <dd>{product.unitLabel}</dd>
        </div>
        <div>
          <dt className="text-[color:var(--muted)]">Stock vendible</dt>
          <dd>
            {product.sellableQty} {product.unitLabel}
          </dd>
        </div>
        <div>
          <dt className="text-[color:var(--muted)]">SKU</dt>
          <dd>{product.sku}</dd>
        </div>
      </dl>

      {product.description ? (
        <p className="mt-8 max-w-prose text-[color:var(--muted)]">{product.description}</p>
      ) : null}

      <AddToCartButton product={product} />
    </main>
  );
}
