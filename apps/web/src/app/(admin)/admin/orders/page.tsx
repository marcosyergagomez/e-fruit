/**
 * Admin order list. Callers: /admin/orders. API: GET /admin/orders.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, formatMoneyCents, type OrderDto } from '@/lib/api';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const result = await api.adminListOrders();
        if (!cancelled) setOrders(result.items);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Error al cargar pedidos');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <header className="mb-8">
        <p className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">Admin</p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-tight">Pedidos</h1>
        <p className="mt-2 text-sm text-[color:var(--muted)]">
          Ciclo PAID → FULFILLING → COMPLETED. Cancelación restockea inventario.
        </p>
      </header>

      {loading ? <p className="text-sm text-[color:var(--muted)]">Cargando…</p> : null}
      {error ? (
        <p className="text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}

      {!loading && !error ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[color:var(--muted)]/30 text-[color:var(--muted)]">
                <th className="py-2 pr-3 font-medium">Pedido</th>
                <th className="py-2 pr-3 font-medium">Estado</th>
                <th className="py-2 pr-3 font-medium">Email</th>
                <th className="py-2 pr-3 font-medium">Total</th>
                <th className="py-2 font-medium">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-[color:var(--muted)]/15">
                  <td className="py-3 pr-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-mono text-xs text-[color:var(--accent)] hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="py-3 pr-3">{order.status}</td>
                  <td className="py-3 pr-3">{order.guestEmail ?? '—'}</td>
                  <td className="py-3 pr-3">{formatMoneyCents(order.totalCents)}</td>
                  <td className="py-3">{new Date(order.createdAt).toLocaleString('es-ES')}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 ? (
            <p className="mt-4 text-[color:var(--muted)]">Sin pedidos todavía.</p>
          ) : null}
        </div>
      ) : null}
    </main>
  );
}
