/**
 * Admin mock inbox. Callers: /admin/emails. API: GET /admin/emails.
 */
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, formatMoneyCents, type MockEmailDto } from '@/lib/api';

export default function AdminEmailsPage() {
  const [items, setItems] = useState<MockEmailDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const result = await api.adminListEmails();
        if (!cancelled) setItems(result.items);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Error al cargar emails');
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
        <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-tight">Emails</h1>
        <p className="mt-2 text-sm text-[color:var(--muted)]">
          Bandeja mock de esta instancia. Se llena al confirmar un checkout y se vacía al reiniciar la API.
        </p>
      </header>

      {loading ? <p className="text-sm text-[color:var(--muted)]">Cargando…</p> : null}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      {!loading && !error && items.length === 0 ? (
        <p className="text-sm text-[color:var(--muted)]">
          Aún no hay confirmaciones. Completa un checkout de invitado para ver el email aquí.
        </p>
      ) : null}

      <ul className="space-y-4">
        {items.map((mail) => {
          const orderNumber = mail.payload.orderNumber;
          const token = mail.payload.accessToken;
          const href =
            orderNumber && token
              ? `/orders/${encodeURIComponent(orderNumber)}?token=${encodeURIComponent(token)}`
              : null;
          return (
            <li
              key={mail.id}
              className="rounded-2xl border border-[color:var(--muted)]/20 bg-white/70 p-5"
            >
              <p className="text-xs uppercase tracking-wide text-[color:var(--muted)]">
                {new Date(mail.createdAt).toLocaleString('es-ES')} · {mail.template}
              </p>
              <h2 className="mt-1 text-lg font-medium">{mail.subject}</h2>
              <p className="mt-1 text-sm text-[color:var(--muted)]">Para {mail.to}</p>
              {typeof mail.payload.totalCents === 'number' ? (
                <p className="mt-2 text-sm">Total {formatMoneyCents(mail.payload.totalCents)}</p>
              ) : null}
              {href ? (
                <Link href={href} className="mt-3 inline-block text-sm text-[color:var(--accent)] hover:underline">
                  Abrir pedido {orderNumber}
                </Link>
              ) : null}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
