/**
 * Checkout two-column desktop: form left, sticky summary right; sticky submit bar on mobile.
 * API: POST /checkout. User: "UPDATE cart page and checkout page for t.* strings and localized product names; keep sticky mobile checkout CTA"
 */
'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from '@/components/locale-provider';
import { api, type CartDto } from '@/lib/api';
import { formatMoney, localizeUnitLabel, pickLocalized } from '@/lib/i18n';
import { getSessionUser, type SessionUser } from '@/lib/session';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORM_ID = 'checkout-form';

export default function CheckoutPage() {
  const router = useRouter();
  const { t, locale } = useLocale();
  const [cart, setCart] = useState<CartDto | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [email, setEmail] = useState('');
  // '' = unknown error: rendered with a localized fallback message.
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const idempotencyKeyRef = useRef<string | null>(null);

  useEffect(() => {
    setUser(getSessionUser());
    void (async () => {
      try {
        const next = await api.getCart();
        setCart(next);
      } catch (err) {
        setError(err instanceof Error ? err.message : '');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const authenticated = Boolean(user);
    const trimmed = email.trim();
    if (!authenticated) {
      if (!trimmed) {
        setError(t.errEnterEmail);
        return;
      }
      if (!EMAIL_RE.test(trimmed)) {
        setError(t.errInvalidEmail);
        return;
      }
    }
    setSubmitting(true);
    setError(null);
    try {
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current = crypto.randomUUID();
      }
      const order = await api.checkout(
        authenticated ? undefined : trimmed,
        idempotencyKeyRef.current,
      );
      router.push(
        `/orders/${encodeURIComponent(order.orderNumber)}?token=${encodeURIComponent(order.accessToken)}`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errCheckoutFailed);
      setSubmitting(false);
    }
  }

  const hasItems = Boolean(cart && cart.items.length > 0);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 pb-28 sm:px-6 sm:py-12 md:pb-12">
      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight sm:text-4xl">
            {t.checkout}
          </h1>
          <span className="rounded-full border border-[color:var(--muted)]/30 px-2.5 py-0.5 text-xs text-[color:var(--muted)]">
            {t.demoBadge}
          </span>
        </div>
        <ol
          className="mt-4 flex flex-wrap gap-2 text-sm text-[color:var(--muted)]"
          aria-label={t.stepsLabel}
        >
          <li>
            <Link href="/cart" className="underline-offset-4 hover:underline">
              {t.cart}
            </Link>
          </li>
          <li aria-hidden>→</li>
          <li className="font-medium text-[color:var(--foreground)]">{t.stepDetails}</li>
          <li aria-hidden>→</li>
          <li>{t.stepConfirmation}</li>
        </ol>
      </header>

      {loading ? (
        <p className="text-[color:var(--muted)]" aria-live="polite">
          {t.loadingCheckout}
        </p>
      ) : null}

      {!loading && error !== null && !cart ? (
        <p className="text-sm text-red-800" role="alert">
          {error || t.errCouldNotLoadCart}
        </p>
      ) : null}

      {!loading && cart && cart.items.length === 0 ? (
        <div className="space-y-2">
          <p className="text-[color:var(--muted)]">{t.checkoutEmptyCart}</p>
          <Link
            href="/catalog"
            className="inline-block text-[color:var(--accent)] underline-offset-4 hover:underline"
          >
            {t.seeCatalog}
          </Link>
        </div>
      ) : null}

      {cart && hasItems ? (
        <form
          id={FORM_ID}
          onSubmit={onSubmit}
          className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]"
          noValidate
        >
          <div className="flex flex-col gap-6">
            {user ? (
              <p className="text-sm text-[color:var(--muted)]">
                {t.orderAs} <strong>{user.email}</strong>
              </p>
            ) : (
              <label className="flex max-w-md flex-col gap-1 text-sm">
                <span>{t.guestEmailLabel}</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  className="w-full border border-[color:var(--muted)]/30 bg-transparent px-3 py-2"
                  placeholder="tu@email.com"
                />
              </label>
            )}

            {error ? (
              <p className="text-sm text-red-800" role="alert">
                {error}
              </p>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="hidden bg-[color:var(--accent)] px-4 py-2.5 text-sm text-white disabled:opacity-50 md:inline-block"
              >
                {submitting ? t.processing : t.confirmOrder}
              </button>
              <Link
                href="/cart"
                className="border border-[color:var(--accent)] px-4 py-2.5 text-sm text-[color:var(--accent)]"
              >
                {t.backToCart}
              </Link>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="border border-[color:var(--muted)]/20 bg-white/60 p-5">
              <h2 className="text-sm font-medium uppercase tracking-wide text-[color:var(--muted)]">
                {t.summary}
              </h2>
              <ul className="mt-4 divide-y divide-[color:var(--muted)]/15 text-sm">
                {cart.items.map((item) => (
                  <li key={item.productId} className="flex justify-between gap-4 py-3">
                    <span>
                      {pickLocalized(locale, item.product.name, item.product.nameEn)} ×{' '}
                      {item.quantity} {localizeUnitLabel(locale, item.product.unitLabel)}
                      {item.isEstimate ? ` ${t.estimatedShort}` : ''}
                    </span>
                    <span className="shrink-0">{formatMoney(item.lineCents, locale)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-lg">
                {t.total}:{' '}
                <span className="font-medium">{formatMoney(cart.subtotalCents, locale)}</span>
              </p>
              {cart.hasEstimatedPrices ? (
                <p className="mt-2 text-xs text-[color:var(--muted)]">{t.estimateCheckoutNote}</p>
              ) : null}
            </div>
          </aside>
        </form>
      ) : null}

      {cart && hasItems ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[color:var(--muted)]/20 bg-[color:var(--background)]/95 p-4 backdrop-blur-md md:hidden">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
            <p className="text-sm">
              {t.total}{' '}
              <span className="font-medium">{formatMoney(cart.subtotalCents, locale)}</span>
            </p>
            <button
              type="submit"
              form={FORM_ID}
              disabled={submitting}
              className="bg-[color:var(--accent)] px-4 py-2.5 text-sm text-white disabled:opacity-50"
            >
              {submitting ? t.processing : t.confirmOrder}
            </button>
          </div>
        </div>
      ) : null}
    </main>
  );
}
