/**
 * Add-to-cart on product detail. Caller: catalog/[slug]/page.tsx.
 * API: POST /cart/items. Phase 1B; no secrets.
 * User: Implement Phase 1B… continue under their authorship.
 */
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ProductDto } from '@/lib/api';
import { api } from '@/lib/api';

type Props = {
  product: Pick<ProductDto, 'id' | 'minQty' | 'stepQty' | 'maxQty' | 'unitLabel' | 'sellableQty'>;
};

export function AddToCartButton({ product }: Props) {
  const router = useRouter();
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
      setOk(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo añadir');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-8 flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-[color:var(--muted)]">Cantidad ({product.unitLabel})</span>
        <input
          type="number"
          min={product.minQty}
          step={product.stepQty}
          max={product.maxQty ?? undefined}
          value={quantity}
          disabled={outOfStock || pending}
          onChange={(e) => setQuantity(Number(e.target.value))}
          className="max-w-[10rem] border border-[color:var(--muted)]/30 bg-transparent px-3 py-2"
        />
      </label>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onAdd}
          disabled={outOfStock || pending}
          className="bg-[color:var(--accent)] px-4 py-2 text-sm text-white disabled:opacity-50"
        >
          {pending ? 'Añadiendo…' : 'Añadir a la cesta'}
        </button>
        {ok ? (
          <button
            type="button"
            onClick={() => router.push('/cart')}
            className="border border-[color:var(--accent)] px-4 py-2 text-sm text-[color:var(--accent)]"
          >
            Ver cesta
          </button>
        ) : null}
      </div>
      {outOfStock ? (
        <p className="text-sm text-red-800" role="status">
          Sin stock vendible
        </p>
      ) : null}
      {error ? (
        <p className="text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}
      {ok ? (
        <p className="text-sm text-[color:var(--muted)]" role="status">
          Añadido a la cesta
        </p>
      ) : null}
    </div>
  );
}
