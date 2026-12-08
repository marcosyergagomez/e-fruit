/**
 * Checkout two-column desktop: form left, sticky summary right.
 * API: POST /checkout. User: "Aplica correcciones TODO esto"
 */
'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { api, formatMoneyCents, type CartDto } from '@/lib/api';
import { getSessionUser, type SessionUser } from '@/lib/session';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CheckoutPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartDto | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [email, setEmail] = useState('');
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
        setError(err instanceof Error ? err.message : 'No se pudo cargar la cesta');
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
        setError('Introduce un email para el pedido invitado');
        return;
      }
      if (!EMAIL_RE.test(trimmed)) {
        setError('Introduce un email válido');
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
      setError(err instanceof Error ? err.message : 'Checkout fallido');
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-tight">
            Checkout
          </h1>
          <span className="rounded-full border border-[color:var(--muted)]/30 px-2.5 py-0.5 text-xs text-[color:var(--muted)]">
            Demo · pago simulado
          </span>
        </div>
        <ol className="mt-4 flex flex-wrap gap-2 text-sm text-[color:var(--muted)]" aria-label="Pasos">
          <li>
            <Link href="/cart" className="underline-offset-4 hover:underline">
              Cesta
            </Link>
          </li>
          <li aria-hidden>→</li>
          <li className="font-medium text-[color:var(--foreground)]">Datos</li>
          <li aria-hidden>→</li>
          <li>Confirmación</li>
        </ol>
      </header>

      {loading ? (
        <p className="text-[color:var(--muted)]" aria-live="polite">
          Cargando checkout…
        </p>
      ) : null}

      {!loading && error && !cart ? (
        <p className="text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}

      {!loading && cart && cart.items.length === 0 ? (
        <div className="space-y-2">
          <p className="text-[color:var(--muted)]">La cesta está vacía.</p>
          <Link
            href="/catalog"
            className="inline-block text-[color:var(--accent)] underline-offset-4 hover:underline"
          >
            Volver al catálogo
          </Link>
        </div>
      ) : null}

      {cart && cart.items.length > 0 ? (
        <form
          onSubmit={onSubmit}
          className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]"
          noValidate
        >
          <div className="flex flex-col gap-6">
            {user ? (
              <p className="text-sm text-[color:var(--muted)]">
                Pedido como <strong>{user.email}</strong>
              </p>
            ) : (
              <label className="flex max-w-md flex-col gap-1 text-sm">
                <span>Email (invitado)</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  className="border border-[color:var(--muted)]/30 bg-transparent px-3 py-2"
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
                className="bg-[color:var(--accent)] px-4 py-2.5 text-sm text-white disabled:opacity-50"
              >
                {submitting ? 'Procesando…' : 'Confirmar pedido'}
              </button>
              <Link
                href="/cart"
                className="border border-[color:var(--accent)] px-4 py-2.5 text-sm text-[color:var(--accent)]"
              >
                Volver a la cesta
              </Link>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="border border-[color:var(--muted)]/20 bg-white/60 p-5">
              <h2 className="text-sm font-medium uppercase tracking-wide text-[color:var(--muted)]">
                Resumen
              </h2>
              <ul className="mt-4 divide-y divide-[color:var(--muted)]/15 text-sm">
                {cart.items.map((item) => (
                  <li key={item.productId} className="flex justify-between gap-4 py-3">
                    <span>
                      {item.product.name} × {item.quantity} {item.product.unitLabel}
                      {item.isEstimate ? ' (est.)' : ''}
                    </span>
                    <span className="shrink-0">{formatMoneyCents(item.lineCents)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-lg">
                Total: <span className="font-medium">{formatMoneyCents(cart.subtotalCents)}</span>
              </p>
              {cart.hasEstimatedPrices ? (
                <p className="mt-2 text-xs text-[color:var(--muted)]">
                  Incluye líneas por peso estimadas. El importe final puede ajustarse al preparar el
                  pedido.
                </p>
              ) : null}
            </div>
          </aside>
        </form>
      ) : null}
    </main>
  );
}
