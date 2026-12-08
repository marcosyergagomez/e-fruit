/**
 * Admin order detail: status machine + WEIGHT fulfill adjust.
 * Callers: /admin/orders/[id]. API: PATCH status, POST weight.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { api, formatMoneyCents, type OrderDto } from '@/lib/api';

const NEXT_STATUS: Record<string, string[]> = {
  PAID: ['FULFILLING', 'CANCELLED'],
  FULFILLING: ['COMPLETED', 'CANCELLED'],
};

export default function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const result = await api.adminGetOrder(params.id);
      setOrder(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar el pedido');
    }
  }, [params.id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function changeStatus(status: string) {
    if (!order) return;
    setBusy(true);
    try {
      const updated = await api.adminUpdateOrderStatus(order.id, status);
      setOrder(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el estado');
    } finally {
      setBusy(false);
    }
  }

  async function onAdjustWeight(event: FormEvent<HTMLFormElement>, itemId: string) {
    event.preventDefault();
    if (!order) return;
    const form = new FormData(event.currentTarget);
    const fulfilledQuantity = Number(form.get('fulfilledQuantity'));
    setBusy(true);
    try {
      const updated = await api.adminAdjustWeight(order.id, itemId, fulfilledQuantity);
      setOrder(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo ajustar el peso');
    } finally {
      setBusy(false);
    }
  }

  if (!order && !error) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-12 text-sm text-[color:var(--muted)]">
        Cargando…
      </main>
    );
  }

  if (!order) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-12">
        <p className="text-sm text-red-800" role="alert">
          {error}
        </p>
      </main>
    );
  }

  const transitions = NEXT_STATUS[order.status] ?? [];

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <Link href="/admin/orders" className="text-sm text-[color:var(--accent)] hover:underline">
        ← Pedidos
      </Link>
      <header className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-tight">
            {order.orderNumber}
          </h1>
          <p className="mt-2 text-sm text-[color:var(--muted)]">
            Estado <strong>{order.status}</strong>
            {order.guestEmail ? ` · ${order.guestEmail}` : ''}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {transitions.map((status) => (
            <button
              key={status}
              type="button"
              disabled={busy}
              onClick={() => void changeStatus(status)}
              className="border border-[color:var(--accent)] px-3 py-1.5 text-sm text-[color:var(--accent)] disabled:opacity-60"
            >
              → {status}
            </button>
          ))}
        </div>
      </header>

      {error ? (
        <p className="mt-4 text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}

      <ul className="mt-8 space-y-4">
        {order.items.map((item) => (
          <li
            key={item.id}
            className="border border-[color:var(--muted)]/20 bg-white/60 px-4 py-3 text-sm"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-medium">{item.productName}</p>
              <p>{formatMoneyCents(item.lineCents)}</p>
            </div>
            <p className="mt-1 text-[color:var(--muted)]">
              Pedido {item.quantity} {item.unitLabel}
              {item.fulfilledQuantity != null
                ? ` · pesado ${item.fulfilledQuantity} ${item.unitLabel}`
                : item.isEstimate
                  ? ' · estimado'
                  : ''}
            </p>
            {item.saleMode === 'WEIGHT' &&
            (order.status === 'PAID' || order.status === 'FULFILLING') ? (
              <form
                className="mt-3 flex flex-wrap items-end gap-2"
                onSubmit={(event) => void onAdjustWeight(event, item.id)}
              >
                <label className="grid gap-1">
                  <span className="text-xs text-[color:var(--muted)]">Peso real (kg)</span>
                  <input
                    name="fulfilledQuantity"
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    defaultValue={item.fulfilledQuantity ?? item.quantity}
                    className="w-28 border border-[color:var(--muted)]/30 bg-white px-2 py-1"
                  />
                </label>
                <button
                  type="submit"
                  disabled={busy}
                  className="bg-[color:var(--accent)] px-3 py-1.5 text-white disabled:opacity-60"
                >
                  Ajustar peso
                </button>
              </form>
            ) : null}
          </li>
        ))}
      </ul>

      <p className="mt-6 text-lg font-medium">Total {formatMoneyCents(order.totalCents)}</p>
      {order.payment ? (
        <p className="text-sm text-[color:var(--muted)]">
          Pago {order.payment.provider} · {order.payment.status} ·{' '}
          {formatMoneyCents(order.payment.amountCents)}
        </p>
      ) : null}
    </main>
  );
}
