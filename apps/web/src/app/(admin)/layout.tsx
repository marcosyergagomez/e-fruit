/**
 * Admin shell with session gate. Callers: all /admin/* routes. Session: localStorage ADMIN.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { clearSession, getSessionUser, isAdminSession } from '@/lib/session';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isAdminSession()) {
      router.replace(`/login?next=${encodeURIComponent(pathname || '/admin/orders')}`);
      return;
    }
    setReady(true);
  }, [pathname, router]);

  if (!ready) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-12 text-sm text-[color:var(--muted)]">
        Comprobando sesión admin…
      </main>
    );
  }

  const user = getSessionUser();

  return (
    <div className="min-h-screen">
      <header className="border-b border-[color:var(--muted)]/20 bg-white/40">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <nav className="flex flex-wrap gap-4 text-sm" aria-label="Admin">
            <Link href="/admin/orders" className="text-[color:var(--accent)] hover:underline">
              Pedidos
            </Link>
            <Link href="/admin/products" className="text-[color:var(--accent)] hover:underline">
              Productos
            </Link>
            <Link href="/admin/import" className="text-[color:var(--accent)] hover:underline">
              Import CSV
            </Link>
            <Link href="/admin/emails" className="text-[color:var(--accent)] hover:underline">
              Emails
            </Link>
            <Link href="/catalog" className="text-[color:var(--muted)] hover:underline">
              Tienda
            </Link>
          </nav>
          <button
            type="button"
            className="text-sm text-[color:var(--muted)] hover:underline"
            onClick={() => {
              clearSession();
              router.push('/login');
            }}
          >
            Salir ({user?.email})
          </button>
        </div>
      </header>
      {children}
    </div>
  );
}
