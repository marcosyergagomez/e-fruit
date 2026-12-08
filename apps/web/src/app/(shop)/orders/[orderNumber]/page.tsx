/**
 * /orders/[orderNumber] confirmation. Caller: redirect from /checkout.
 * API: GET /orders/:orderNumber. Phase 1B; no secrets.
 * User: Implement Phase 1B… continue under their authorship.
 */
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api, formatMoneyCents } from '@/lib/api';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ orderNumber: string }>;
};

export default async function OrderConfirmationPage({ params }: Props) {
  const { orderNumber } = await params;

  let order: Awaited<ReturnType<typeof api.getOrder>> | null = null;
  try {
    order = await api.getOrder(orderNumber);
  } catch {
    notFound();
  }

  if (!order) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <p className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">Confirmación</p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl tracking-tight">
        Pedido {order.orderNumber}
      </h1>
      <p className="mt-3 text-[color:var(--muted)]">
        Estado: {order.status}
        {order.payment
          ? ` · Pago ${order.payment.provider.toLowerCase()} ${order.payment.status.toLowerCase()}`
          : ''}
      </p>
      {order.guestEmail ? (
        <p className="mt-1 text-sm text-[color:var(--muted)]">Email: {order.guestEmail}</p>
      ) : null}

      <ul className="mt-8 divide-y divide-[color:var(--muted)]/20 text-sm">
        {order.items.map((item) => (
          <li key={`${item.productId}-${item.productName}`} className="flex justify-between gap-4 py-3">
            <span>
              {item.productName} × {item.quantity} {item.unitLabel}
              {item.isEstimate ? ' (est.)' : ''}
            </span>
            <span>{formatMoneyCents(item.lineCents)}</span>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-lg">
        Total: <span className="font-medium">{formatMoneyCents(order.totalCents)}</span>
      </p>

      <nav className="mt-10 flex flex-wrap gap-4 text-sm">
        <Link href="/catalog" className="text-[color:var(--accent)] underline-offset-4 hover:underline">
          Seguir comprando
        </Link>
        <Link href="/" className="text-[color:var(--accent)] underline-offset-4 hover:underline">
          Inicio
        </Link>
      </nav>
    </main>
  );
}
