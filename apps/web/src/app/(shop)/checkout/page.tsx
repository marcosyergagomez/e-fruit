/**
 * Checkout guest or authenticated. Callers: /cart CTA. API: POST /checkout.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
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
    <main className="mx-auto max-w-xl px-6 py-12">
      <header className="mb-8">
        <p className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">Tienda</p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-tight">Checkout</h1>
        <p className="mt-2 text-[color:var(--muted)]">
          Pago simulado: al confirmar, el pedido pasa a pagado sin pasarela real.
        </p>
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
        <form onSubmit={onSubmit} className="flex flex-col gap-6" noValidate>
          <ul className="divide-y divide-[color:var(--muted)]/20 text-sm">
            {cart.items.map((item) => (
              <li key={item.productId} className="flex justify-between gap-4 py-3">
                <span>
                  {item.product.name} × {item.quantity} {item.product.unitLabel}
                  {item.isEstimate ? ' (est.)' : ''}
                </span>
                <span>{formatMoneyCents(item.lineCents)}</span>
              </li>
            ))}
          </ul>

          <p className="text-lg">
            Total: <span className="font-medium">{formatMoneyCents(cart.subtotalCents)}</span>
          </p>
          {cart.hasEstimatedPrices ? (
            <p className="text-sm text-[color:var(--muted)]">
              Incluye líneas por peso estimadas. El importe final puede ajustarse al preparar el
              pedido.
            </p>
          ) : null}

          {user ? (
            <p className="text-sm text-[color:var(--muted)]">
              Pedido como <strong>{user.email}</strong>
            </p>
          ) : (
            <label className="flex flex-col gap-1 text-sm">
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
              className="bg-[color:var(--accent)] px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              {submitting ? 'Procesando…' : 'Pagar (simulado)'}
            </button>
            <Link
              href="/cart"
              className="border border-[color:var(--accent)] px-4 py-2 text-sm text-[color:var(--accent)]"
            >
              Volver a la cesta
            </Link>
          </div>
        </form>
      ) : null}
    </main>
  );
}
