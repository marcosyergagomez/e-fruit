/**
 * Add-to-cart on product detail. Caller: catalog/[slug]/page.tsx.
 * API: POST /cart/items. User: "Aplica correcciones TODO esto" — QtyStepper + toast + sticky CTA.
 */
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/cart-provider';
import { QtyStepper, formatQtyHelper } from '@/components/qty-stepper';
import type { ProductDto } from '@/lib/api';
import { api } from '@/lib/api';

type Props = {
  product: Pick<
    ProductDto,
    | 'id'
    | 'name'
    | 'minQty'
    | 'stepQty'
    | 'maxQty'
    | 'unitLabel'
    | 'sellableQty'
    | 'saleMode'
  >;
};

function formatStock(qty: number, unitLabel: string): string {
  const formatted = new Intl.NumberFormat('es-ES', {
    maximumFractionDigits: 3,
  }).format(qty);
  return `Quedan ~${formatted} ${unitLabel}`;
}

export function AddToCartButton({ product }: Props) {
  const router = useRouter();
  const { notifyAdded, refreshCart } = useCart();
  const [quantity, setQuantity] = useState(product.minQty);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  const outOfStock = product.sellableQty <= 0;

  async function onAdd() {
    setPending(true);
    setError(null);
    setOk(false);
    try {
      await api.addCartItem(product.id, quantity);
      notifyAdded(product.name);
      await refreshCart();
      setOk(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo añadir');
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <div className="mt-8 flex flex-col gap-3 pb-24 md:pb-0">
        <div className="flex flex-col gap-2">
          <span className="text-sm text-[color:var(--muted)]">Cantidad ({product.unitLabel})</span>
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
            {formatQtyHelper(product.minQty, product.stepQty, product.unitLabel)}
          </span>
        </div>

        {!outOfStock ? (
          <p className="text-sm text-[color:var(--muted)]">
            {formatStock(product.sellableQty, product.unitLabel)}
          </p>
        ) : null}

        {product.saleMode === 'WEIGHT' ? (
          <p className="text-sm text-[color:var(--muted)]">
            El precio por {product.unitLabel} es fijo; el total de la línea es una estimación hasta
            pesar el producto.
          </p>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onAdd}
            disabled={outOfStock || pending}
            className="bg-[color:var(--accent)] px-4 py-2.5 text-sm text-white disabled:opacity-50"
          >
            {pending ? 'Añadiendo…' : 'Añadir a la cesta'}
          </button>
          {ok ? (
            <button
              type="button"
              onClick={() => router.push('/cart')}
              className="border border-[color:var(--accent)] px-4 py-2.5 text-sm text-[color:var(--accent)]"
            >
              Ver cesta
            </button>
          ) : null}
        </div>

        {outOfStock ? (
          <p className="text-sm text-red-800" role="status">
            Agotado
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
            {outOfStock ? 'Agotado' : pending ? 'Añadiendo…' : 'Añadir a la cesta'}
          </button>
        </div>
      </div>
    </>
  );
}
