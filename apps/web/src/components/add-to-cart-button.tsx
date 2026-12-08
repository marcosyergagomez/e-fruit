/**
 * Add-to-cart on product detail. Caller: product-detail-view.tsx.
 * API: POST /cart/items. User: "Use t + pickLocalized + localizeUnitLabel for stock copy - Sticky mobile CTA still works"
 */
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/cart-provider';
import { useLocale } from '@/components/locale-provider';
import { QtyStepper, formatQtyHelper } from '@/components/qty-stepper';
import type { ProductDto } from '@/lib/api';
import { api } from '@/lib/api';
import { localizeUnitLabel, pickLocalized } from '@/lib/i18n';

type Props = {
  product: Pick<
    ProductDto,
    | 'id'
    | 'name'
    | 'nameEn'
    | 'minQty'
    | 'stepQty'
    | 'maxQty'
    | 'unitLabel'
    | 'sellableQty'
    | 'saleMode'
  >;
};

export function AddToCartButton({ product }: Props) {
  const router = useRouter();
  const { notifyAdded, refreshCart } = useCart();
  const { t, locale } = useLocale();
  const [quantity, setQuantity] = useState(product.minQty);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  const outOfStock = product.sellableQty <= 0;
  const name = pickLocalized(locale, product.name, product.nameEn);
  const unit = localizeUnitLabel(locale, product.unitLabel);
  const stockQty = new Intl.NumberFormat(locale === 'en' ? 'en-GB' : 'es-ES', {
    maximumFractionDigits: 3,
  }).format(product.sellableQty);

  async function onAdd() {
    setPending(true);
    setError(null);
    setOk(false);
    try {
      await api.addCartItem(product.id, quantity);
      notifyAdded(name);
      await refreshCart();
      setOk(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errCouldNotAdd);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <div className="mt-8 flex flex-col gap-3 pb-24 md:pb-0">
        <div className="flex flex-col gap-2">
          <span className="text-sm text-[color:var(--muted)]">{t.quantityUnit(unit)}</span>
          <QtyStepper
            value={quantity}
            min={product.minQty}
            step={product.stepQty}
            max={product.maxQty}
            disabled={outOfStock || pending}
            onChange={(next) => {
              setQuantity(next);
              setOk(false);
            }}
          />
          <span className="text-xs text-[color:var(--muted)]">
            {formatQtyHelper(product.minQty, product.stepQty, unit, t.qtyHelper, locale)}
          </span>
        </div>

        {!outOfStock ? (
          <p className="text-sm text-[color:var(--muted)]">{t.remaining(stockQty, unit)}</p>
        ) : null}

        {product.saleMode === 'WEIGHT' ? (
          <p className="text-sm text-[color:var(--muted)]">{t.weightPriceNote(unit)}</p>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onAdd}
            disabled={outOfStock || pending}
            className="bg-[color:var(--accent)] px-4 py-2.5 text-sm text-white disabled:opacity-50"
          >
            {pending ? t.adding : t.addToCart}
          </button>
          {ok ? (
            <button
              type="button"
              onClick={() => router.push('/cart')}
              className="border border-[color:var(--accent)] px-4 py-2.5 text-sm text-[color:var(--accent)]"
            >
              {t.viewCart}
            </button>
          ) : null}
        </div>

        {outOfStock ? (
          <p className="text-sm text-red-800" role="status">
            {t.outOfStock}
          </p>
        ) : null}
        {error ? (
          <p className="text-sm text-red-800" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[color:var(--muted)]/20 bg-[color:var(--background)]/95 p-4 backdrop-blur-md md:hidden">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <QtyStepper
            value={quantity}
            min={product.minQty}
            step={product.stepQty}
            max={product.maxQty}
            disabled={outOfStock || pending}
            onChange={(next) => {
              setQuantity(next);
              setOk(false);
            }}
          />
          <button
            type="button"
            onClick={onAdd}
            disabled={outOfStock || pending}
            className="flex-1 bg-[color:var(--accent)] px-4 py-2.5 text-sm text-white disabled:opacity-50"
          >
            {outOfStock ? t.outOfStock : pending ? t.adding : t.addToCart}
          </button>
        </div>
      </div>
    </>
  );
}
