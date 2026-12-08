/**
 * Catalog grid card with quick-add. Callers: catalog-client.tsx.
 * User: "Localized name via pickLocalized ... Add button uses t.add / t.adding / t.outOfStock / t.estimatedAtWeigh"
 */
'use client';

import Link from 'next/link';
import { useState, type MouseEvent } from 'react';
import { useCart } from '@/components/cart-provider';
import { useLocale } from '@/components/locale-provider';
import { ProductImage } from '@/components/product-image';
import { QtyStepper } from '@/components/qty-stepper';
import { api, type ProductDto } from '@/lib/api';
import { formatUnitPriceLocalized, pickLocalized } from '@/lib/i18n';

type Props = {
  product: ProductDto;
  priority?: boolean;
};

export function CatalogProductCard({ product, priority }: Props) {
  const { notifyAdded, refreshCart } = useCart();
  const { t, locale } = useLocale();
  const [quantity, setQuantity] = useState(product.minQty);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const outOfStock = product.sellableQty <= 0;
  const name = pickLocalized(locale, product.name, product.nameEn);
  const categoryName = product.category
    ? pickLocalized(locale, product.category.name, product.category.nameEn)
    : null;

  async function onAdd(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock || pending) return;
    setPending(true);
    setError(null);
    try {
      await api.addCartItem(product.id, quantity);
      notifyAdded(name);
      await refreshCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errCouldNotAdd);
    } finally {
      setPending(false);
    }
  }

  return (
    <article className="overflow-hidden rounded-xl bg-white/70 shadow-sm ring-1 ring-black/5 transition hover:shadow-md">
      <Link
        href={`/catalog/${product.slug}`}
        className="group relative block aspect-square overflow-hidden bg-[color:var(--background)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--accent)]"
      >
        <ProductImage
          src={product.imageUrl}
          alt={name}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          priority={priority}
          className="object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="space-y-2 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[color:var(--accent)]/10 px-2.5 py-0.5 text-xs font-medium text-[color:var(--accent)]">
            {product.saleMode === 'WEIGHT' ? t.byWeight : t.byUnit}
          </span>
          {categoryName ? (
            <span className="text-xs text-[color:var(--muted)]">· {categoryName}</span>
          ) : null}
        </div>

        <h2 className="text-lg font-medium">
          <Link
            href={`/catalog/${product.slug}`}
            className="hover:text-[color:var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--accent)]"
          >
            {name}
          </Link>
        </h2>

        <p className="text-lg font-medium">{formatUnitPriceLocalized(product, locale)}</p>

        {product.saleMode === 'WEIGHT' ? (
          <p className="text-xs text-[color:var(--muted)]">{t.estimatedAtWeigh}</p>
        ) : null}

        {outOfStock ? (
          <p className="text-sm text-red-800" role="status">
            {t.outOfStock}
          </p>
        ) : (
          <div
            className="flex flex-wrap items-center gap-2 pt-1"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <QtyStepper
              value={quantity}
              min={product.minQty}
              step={product.stepQty}
              max={product.maxQty}
              disabled={pending}
              onChange={setQuantity}
              aria-label={t.quantityOf(name)}
            />
            <button
              type="button"
              onClick={onAdd}
              disabled={pending}
              className="bg-[color:var(--accent)] px-3 py-2 text-sm text-white disabled:opacity-50"
            >
              {pending ? t.adding : t.add}
            </button>
          </div>
        )}

        {error ? (
          <p className="text-sm text-red-800" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </article>
  );
}
