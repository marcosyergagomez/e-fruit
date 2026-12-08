/**
 * /cart — list/qty/remove/subtotal + sticky checkout CTA.
 * API: GET/PATCH/DELETE /cart*. User: "UPDATE cart page and checkout page for t.* strings and localized product names; keep sticky mobile checkout CTA"
 */
'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useCart } from '@/components/cart-provider';
import { useLocale } from '@/components/locale-provider';
import { ProductImage } from '@/components/product-image';
import { api, type CartDto } from '@/lib/api';
import { formatMoney, localizeUnitLabel, pickLocalized } from '@/lib/i18n';

export default function CartPage() {
  const { refreshCart } = useCart();
  const { t, locale } = useLocale();
  const [cart, setCart] = useState<CartDto | null>(null);
  // '' = unknown error: rendered with the localized fallback message.
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const next = await api.getCart();
      setCart(next);
      await refreshCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : '');
    } finally {
      setLoading(false);
    }
  }, [refreshCart]);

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
      await refreshCart();
    } catch (err) {
      const message = err instanceof Error ? err.message : t.errCouldNotUpdate;
      try {
        const next = await api.getCart();
        setCart(next);
        await refreshCart();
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
    }
    delete qtyTimers.current[productId];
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
      await refreshCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errCouldNotRemove);
    } finally {
      setBusyId(null);
    }
  }

  const hasItems = Boolean(cart && cart.items.length > 0);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 pb-28 sm:px-6 sm:py-12 md:pb-12">
      <header className="mb-8">
        <p className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">{t.shop}</p>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight sm:text-4xl">
          {t.cart}
        </h1>
      </header>

      {loading ? (
        <p className="text-[color:var(--muted)]" aria-live="polite">
          {t.loadingCart}
        </p>
      ) : null}

      {error !== null ? (
        <div className="mb-4 space-y-1" role="alert">
          <p className="text-sm text-red-800">{error || t.errCouldNotLoadCart}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void load();
            }}
            className="text-sm text-[color:var(--accent)] underline-offset-4 hover:underline"
          >
            {t.retry}
          </button>
        </div>
      ) : null}

      {!loading && error === null && cart && cart.items.length === 0 ? (
        <div className="space-y-3">
          <p className="text-lg text-[color:var(--muted)]">{t.cartEmptyTitle}</p>
          <p className="text-sm text-[color:var(--muted)]">{t.emptyCartHint}</p>
          <Link
            href="/catalog"
            className="inline-block bg-[color:var(--accent)] px-4 py-2 text-sm text-white"
          >
            {t.emptyCartCta}
          </Link>
        </div>
      ) : null}

      {hasItems && cart ? (
        <>
          <ul className="divide-y divide-[color:var(--muted)]/20">
            {cart.items.map((item) => {
              const name = pickLocalized(locale, item.product.name, item.product.nameEn);
              const unit = localizeUnitLabel(locale, item.product.unitLabel);
              return (
                <li
                  key={item.productId}
                  className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-white/70 ring-1 ring-black/5">
                      <ProductImage src={item.product.imageUrl} alt={name} sizes="64px" />
                    </div>
                    <div className="min-w-0">
                      <Link
                        href={`/catalog/${item.product.slug}`}
                        className="text-lg font-medium hover:text-[color:var(--accent)]"
                      >
                        {name}
                      </Link>
                      <p className="mt-1 text-sm text-[color:var(--muted)]">
                        {formatMoney(item.product.priceCents, locale)}/{unit}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2 text-sm">
                      <span className="sr-only">{t.quantity}</span>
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
                      <span className="text-[color:var(--muted)]">{unit}</span>
                    </label>
                    <p className="min-w-[5rem] text-right font-medium">
                      {formatMoney(item.lineCents, locale)}
                      {item.isEstimate ? (
                        <span className="block text-xs font-normal text-[color:var(--muted)]">
                          {t.estimated}
                        </span>
                      ) : null}
                    </p>
                    <button
                      type="button"
                      disabled={busyId === item.productId}
                      onClick={() => void remove(item.productId)}
                      className="text-sm text-red-800 underline-offset-4 hover:underline disabled:opacity-50"
                    >
                      {t.remove}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-8 hidden border-t border-[color:var(--muted)]/20 pt-6 md:block">
            <p className="text-lg">
              {t.subtotal}:{' '}
              <span className="font-medium">{formatMoney(cart.subtotalCents, locale)}</span>
            </p>
            {cart.hasEstimatedPrices ? (
              <p className="mt-2 text-sm text-[color:var(--muted)]">{t.estimateNote}</p>
            ) : null}
            <Link
              href="/checkout"
              className="mt-6 inline-block bg-[color:var(--accent)] px-4 py-2 text-sm text-white"
            >
              {t.goToCheckout}
            </Link>
          </div>

          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[color:var(--muted)]/20 bg-[color:var(--background)]/95 p-4 backdrop-blur-md md:hidden">
            <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
              <p className="text-sm">
                {t.subtotal}{' '}
                <span className="font-medium">{formatMoney(cart.subtotalCents, locale)}</span>
              </p>
              <Link
                href="/checkout"
                className="bg-[color:var(--accent)] px-4 py-2.5 text-sm text-white"
              >
                {t.goToCheckout}
              </Link>
            </div>
          </div>
        </>
      ) : null}
    </main>
  );
}
