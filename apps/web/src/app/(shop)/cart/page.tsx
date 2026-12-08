/**
 * /cart — list/qty/remove/subtotal. Callers: home, product CTA.
 * API: GET/PATCH/DELETE /cart*. Phase 1B; no secrets.
 * User: Implement Phase 1B… continue under their authorship.
 */
'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { api, formatMoneyCents, type CartDto } from '@/lib/api';

export default function CartPage() {
  const [cart, setCart] = useState<CartDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const next = await api.getCart();
      setCart(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar la cesta');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function changeQty(productId: string, quantity: number) {
    setBusyId(productId);
    setError(null);
    try {
      const next = await api.updateCartItem(productId, quantity);
      setCart(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar');
    } finally {
      setBusyId(null);
    }
  }

  async function remove(productId: string) {
    setBusyId(productId);
    setError(null);
    try {
      const next = await api.removeCartItem(productId);
      setCart(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">Tienda</p>
          <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-tight">Cesta</h1>
        </div>
        <nav className="flex gap-4 text-sm">
          <Link href="/catalog" className="text-[color:var(--accent)] underline-offset-4 hover:underline">
            Catálogo
          </Link>
          <Link href="/" className="text-[color:var(--accent)] underline-offset-4 hover:underline">
            Inicio
          </Link>
        </nav>
      </header>

      {loading ? <p className="text-[color:var(--muted)]">Cargando…</p> : null}
      {error ? (
        <p className="mb-4 text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}

      {!loading && cart && cart.items.length === 0 ? (
        <p className="text-[color:var(--muted)]">
          La cesta está vacía.{' '}
          <Link href="/catalog" className="text-[color:var(--accent)] underline-offset-4 hover:underline">
            Ver catálogo
          </Link>
        </p>
      ) : null}

      {cart && cart.items.length > 0 ? (
        <>
          <ul className="divide-y divide-[color:var(--muted)]/20">
            {cart.items.map((item) => (
              <li
                key={item.productId}
                className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <Link
                    href={`/catalog/${item.product.slug}`}
                    className="text-lg font-medium hover:text-[color:var(--accent)]"
                  >
                    {item.product.name}
                  </Link>
                  <p className="mt-1 text-sm text-[color:var(--muted)]">
                    {formatMoneyCents(item.product.priceCents)}/{item.product.unitLabel}
                    {item.isEstimate ? ' · estimado' : ''}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2 text-sm">
                    <span className="sr-only">Cantidad</span>
                    <input
                      type="number"
                      min={item.product.minQty}
                      step={item.product.stepQty}
                      max={item.product.maxQty ?? undefined}
                      value={item.quantity}
                      disabled={busyId === item.productId}
                      onChange={(e) => {
                        const value = Number(e.target.value);
                        if (Number.isFinite(value) && value > 0) {
                          void changeQty(item.productId, value);
                        }
                      }}
                      className="w-24 border border-[color:var(--muted)]/30 bg-transparent px-2 py-1"
                    />
                    <span className="text-[color:var(--muted)]">{item.product.unitLabel}</span>
                  </label>
                  <p className="min-w-[5rem] text-right font-medium">
                    {formatMoneyCents(item.lineCents)}
                  </p>
                  <button
                    type="button"
                    disabled={busyId === item.productId}
                    onClick={() => void remove(item.productId)}
                    className="text-sm text-red-800 underline-offset-4 hover:underline disabled:opacity-50"
                  >
                    Quitar
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8 border-t border-[color:var(--muted)]/20 pt-6">
            <p className="text-lg">
              Subtotal:{' '}
              <span className="font-medium">{formatMoneyCents(cart.subtotalCents)}</span>
            </p>
            {cart.hasEstimatedPrices ? (
              <p className="mt-2 text-sm text-[color:var(--muted)]">
                Algunos totales por peso son estimados; el peso final puede ajustarse al preparar el
                pedido.
              </p>
            ) : null}
            <Link
              href="/checkout"
              className="mt-6 inline-block bg-[color:var(--accent)] px-4 py-2 text-sm text-white"
            >
              Ir al checkout
            </Link>
          </div>
        </>
      ) : null}
    </main>
  );
}
