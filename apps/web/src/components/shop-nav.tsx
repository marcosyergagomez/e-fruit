/**
 * Shared storefront nav. Callers: (shop)/layout, home. Admin only if session ADMIN.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { clearSession, getSessionUser, type SessionUser } from '@/lib/session';

type Props = {
  showBrand?: boolean;
  /** light = on dark hero backgrounds */
  tone?: 'default' | 'light';
};

export function ShopNav({ showBrand = true, tone = 'default' }: Props) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const brandClass =
    tone === 'light'
      ? 'text-white'
      : 'text-[color:var(--foreground)]';
  const linkClass =
    tone === 'light'
      ? 'text-white/90 underline-offset-4 hover:underline'
      : 'text-[color:var(--accent)] underline-offset-4 hover:underline';
  const mutedClass =
    tone === 'light'
      ? 'text-white/75 underline-offset-4 hover:underline'
      : 'text-[color:var(--muted)] underline-offset-4 hover:underline';

  useEffect(() => {
    setUser(getSessionUser());
  }, []);

  function logout() {
    clearSession();
    setUser(null);
    router.push('/');
    router.refresh();
  }

  return (
    <nav
      className="flex flex-wrap items-center gap-4 text-sm"
      aria-label="Navegación de tienda"
    >
      {showBrand ? (
        <Link
          href="/"
          className={`font-[family-name:var(--font-display)] text-base tracking-tight ${brandClass}`}
        >
          e-fruit
        </Link>
      ) : null}
      <Link href="/catalog" className={linkClass}>
        Catálogo
      </Link>
      <Link href="/cart" className={linkClass}>
        Cesta
      </Link>
      {user?.role === 'ADMIN' ? (
        <Link href="/admin/orders" className={linkClass}>
          Admin
        </Link>
      ) : null}
      {user ? (
        <button type="button" onClick={logout} className={mutedClass}>
          Salir ({user.name ?? user.email})
        </button>
      ) : (
        <Link href="/login" className={mutedClass}>
          Acceder
        </Link>
      )}
    </nav>
  );
}
