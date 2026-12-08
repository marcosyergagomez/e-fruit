/**
 * Localized PDP body (name/description/trust copy). Caller: (shop)/catalog/[slug]/page.tsx.
 * User: "UPDATE PDP ... for localized name/description + trust copy from t"
 */
'use client';

import Link from 'next/link';
import { AddToCartButton } from '@/components/add-to-cart-button';
import { useLocale } from '@/components/locale-provider';
import { ProductImage } from '@/components/product-image';
import type { ProductDto } from '@/lib/api';
import { formatUnitPriceLocalized, localizeUnitLabel, pickLocalized } from '@/lib/i18n';

export function ProductDetailView({ product }: { product: ProductDto }) {
  const { t, locale } = useLocale();
  const name = pickLocalized(locale, product.name, product.nameEn);
  const description = product.description
    ? pickLocalized(locale, product.description, product.descriptionEn)
    : null;
  const categoryName = product.category
    ? pickLocalized(locale, product.category.name, product.category.nameEn)
    : t.productFallback;
  const unit = localizeUnitLabel(locale, product.unitLabel);
  const minLabel = new Intl.NumberFormat(locale === 'en' ? 'en-GB' : 'es-ES', {
    maximumFractionDigits: 3,
  }).format(product.minQty);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <p className="mb-6">
        <Link
          href="/catalog"
          className="text-sm text-[color:var(--accent)] underline-offset-4 hover:underline"
        >
          {t.backToCatalog}
        </Link>
      </p>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-white/70 ring-1 ring-black/5">
          <ProductImage
            src={product.imageUrl}
            alt={name}
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>

        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">
            {categoryName}
            <span className="mx-2">·</span>
            {product.saleMode === 'WEIGHT' ? t.byWeight : t.byUnit}
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl tracking-tight sm:text-4xl">
            {name}
          </h1>

          <p className="mt-6 text-3xl font-medium tracking-tight">
            {formatUnitPriceLocalized(product, locale)}
          </p>

          {product.saleMode === 'WEIGHT' ? (
            <p className="mt-2 text-sm text-[color:var(--muted)]">{t.weightPriceNote(unit)}</p>
          ) : null}

          {description ? (
            <p className="mt-6 max-w-prose text-[color:var(--muted)]">{description}</p>
          ) : null}

          <ul className="mt-8 space-y-2 text-sm text-[color:var(--muted)]">
            <li>{t.freshness}</li>
            <li>{t.origin}</li>
            <li>{t.deliveryNote}</li>
            <li>{t.minimumLine(minLabel, unit)}</li>
          </ul>

          <AddToCartButton product={product} />
        </div>
      </div>
    </main>
  );
}
