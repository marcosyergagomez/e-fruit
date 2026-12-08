/**
 * /cart — list/qty/remove/subtotal. Callers: home, product CTA.
 * API: GET/PATCH/DELETE /cart*. Phase 1C; no secrets.
 */
'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ProductImage } from '@/components/product-image';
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

  const qtyTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  async function changeQty(productId: string, quantity: number) {
    setBusyId(productId);
    setError(null);
    try {
      const next = await api.updateCartItem(productId, quantity);
      setCart(next);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo actualizar';
      try {
        const next = await api.getCart();
        setCart(next);
      } catch {
        // keep previous cart UI if refresh fails
      }
      setError(message);
    } finally {
      setBusyId(null);
    }
  }

  function clearQtyTimer(productId: string) {
    const existing = qtyTimers.current[productId];
    if (existing) {
      clearTimeout(existing);
      delete qtyTimers.current[productId];
    }
  }

  function scheduleQty(productId: string, raw: string) {
    const value = Number(raw);
    if (Number.isFinite(value) && value > 0) {
      setCart((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          items: prev.items.map((item) =>
            item.productId === productId ? { ...item, quantity: value } : item,
          ),
        };
      });
    }
    clearQtyTimer(productId);
    qtyTimers.current[productId] = setTimeout(() => {
      delete qtyTimers.current[productId];
      if (Number.isFinite(value) && value > 0) {
        void changeQty(productId, value);
      }
    }, 400);
  }

  useEffect(() => {
    const timers = qtyTimers.current;
    return () => {
      for (const timer of Object.values(timers)) {
        clearTimeout(timer);
      }
    };
  }, []);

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
      <header className="mb-8">
        <p className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">Tienda</p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-tight">Cesta</h1>
      </header>

      {loading ? (
        <p className="text-[color:var(--muted)]" aria-live="polite">
          Cargando cesta…
        </p>
      ) : null}

      {error ? (
        <div className="mb-4 space-y-1" role="alert">
          <p className="text-sm text-red-800">{error}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void load();
            }}
            className="text-sm text-[color:var(--accent)] underline-offset-4 hover:underline"
          >
            Reintentar
          </button>
        </div>
      ) : null}

      {!loading && !error && cart && cart.items.length === 0 ? (
        <div className="space-y-2">
          <p className="text-[color:var(--muted)]">La cesta está vacía.</p>
          <Link
            href="/catalog"
            className="inline-block text-[color:var(--accent)] underline-offset-4 hover:underline"
          >
            Ver catálogo
          </Link>
        </div>
      ) : null}

      {cart && cart.items.length > 0 ? (
        <>
          <ul className="divide-y divide-[color:var(--muted)]/20">
            {cart.items.map((item) => (
              <li
                key={item.productId}
                className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-white/70 ring-1 ring-black/5">
                    <ProductImage
                      src={item.product.imageUrl}
                      alt={item.product.name}
                      sizes="64px"
                    />
                  </div>
                  <div>
                    <Link
                      href={`/catalog/${item.product.slug}`}
                      className="text-lg font-medium hover:text-[color:var(--accent)]"
                    >
                      {item.product.name}
                    </Link>
                    <p className="mt-1 text-sm text-[color:var(--muted)]">
                      {formatMoneyCents(item.product.priceCents)}/{item.product.unitLabel}
                    </p>
                  </div>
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
                      aria-busy={busyId === item.productId}
                      onChange={(e) => scheduleQty(item.productId, e.target.value)}
                      onBlur={(e) => {
                        clearQtyTimer(item.productId);
                        const value = Number(e.target.value);
                        if (Number.isFinite(value) && value > 0) {
                          void changeQty(item.productId, value);
                        }
                      }}
                      className="w-24 border border-[color:var(--muted)]/30 bg-transparent px-2 py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--accent)]"
                    />
                    <span className="text-[color:var(--muted)]">{item.product.unitLabel}</span>
                  </label>
                  <p className="min-w-[5rem] text-right font-medium">
                    {formatMoneyCents(item.lineCents)}
                    {item.isEstimate ? (
                      <span className="block text-xs font-normal text-[color:var(--muted)]">
                        estimado
                      </span>
                    ) : null}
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
