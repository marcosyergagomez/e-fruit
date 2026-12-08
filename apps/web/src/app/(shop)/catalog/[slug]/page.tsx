import Image from 'next/image';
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
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-white/70 ring-1 ring-black/5">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[color:var(--muted)]">
              Sin foto
            </div>
          )}
        </div>

        <div>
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

          <dl className="mt-8 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-[color:var(--muted)]">Precio</dt>
              <dd className="text-lg font-medium">{formatUnitPrice(product)}</dd>
              {product.saleMode === 'WEIGHT' ? (
                <dd className="text-xs text-[color:var(--muted)]">
                  Precio estimado; el peso final puede ajustarse.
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
          </dl>

          {product.description ? (
            <p className="mt-8 max-w-prose text-[color:var(--muted)]">{product.description}</p>
          ) : null}

          <AddToCartButton product={product} />
        </div>
      </div>
    </main>
  );
}
