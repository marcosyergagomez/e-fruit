/**
 * Product detail (PDP) with trust block + retail layout.
 * User: "Aplica correcciones TODO esto" — big price, trust lines, human stock.
 */
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AddToCartButton } from '@/components/add-to-cart-button';
import { ProductImage } from '@/components/product-image';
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

  const minLabel = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 3 }).format(
    product.minQty,
  );

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <p className="mb-6">
        <Link
          href="/catalog"
          className="text-sm text-[color:var(--accent)] underline-offset-4 hover:underline"
        >
          ← Volver al catálogo
        </Link>
      </p>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-white/70 ring-1 ring-black/5">
          <ProductImage
            src={product.imageUrl}
            alt={product.name}
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>

        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">
            {product.category?.name ?? 'Producto'}
            <span className="mx-2">·</span>
            {product.saleMode === 'WEIGHT' ? 'Por peso' : 'Por unidad'}
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl tracking-tight">
            {product.name}
          </h1>

          <p className="mt-6 text-3xl font-medium tracking-tight">
            {formatUnitPrice(product)}
          </p>

          {product.saleMode === 'WEIGHT' ? (
            <p className="mt-2 text-sm text-[color:var(--muted)]">
              Precio por {product.unitLabel} fijo; el total de línea se estima hasta el pesaje.
            </p>
          ) : null}

          {product.description ? (
            <p className="mt-6 max-w-prose text-[color:var(--muted)]">{product.description}</p>
          ) : null}

          <ul className="mt-8 space-y-2 text-sm text-[color:var(--muted)]">
            <li>Frescor del día — seleccionado para la demo</li>
            <li>Origen demo — datos de portfolio, no tienda real</li>
            <li>Entrega en franja ficticia (mañana o tarde)</li>
            <li>
              Mínimo {minLabel} {product.unitLabel}
            </li>
          </ul>

          <AddToCartButton product={product} />
        </div>
      </div>
    </main>
  );
}
