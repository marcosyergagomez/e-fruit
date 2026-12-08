/**
 * Shared storefront nav with cart badge. Callers: (shop)/layout, home.
 * User: "Aplica correcciones TODO esto" — Cesta badge from useCart.
 */
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useCart } from '@/components/cart-provider';
import { clearSession, getSessionUser, type SessionUser } from '@/lib/session';

type Props = {
  showBrand?: boolean;
  /** Heavier display weight for shop header brand. */
  brandWeight?: boolean;
  /** light = on dark hero backgrounds */
  tone?: 'default' | 'light';
};

export function ShopNav({ showBrand = true, brandWeight = false, tone = 'default' }: Props) {
  const router = useRouter();
  const { itemCount } = useCart();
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
          className={`font-[family-name:var(--font-display)] tracking-tight ${brandClass} ${
            brandWeight ? 'text-xl font-semibold' : 'text-base'
          }`}
        >
          e-fruit
        </Link>
      ) : null}
      <Link href="/catalog" className={linkClass}>
        Catálogo
      </Link>
      <Link href="/cart" className={`${linkClass} inline-flex items-center gap-1.5`}>
        Cesta
        {itemCount > 0 ? (
          <span
            className={`inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-xs tabular-nums ${
              tone === 'light'
                ? 'bg-white text-[color:var(--foreground)]'
                : 'bg-[color:var(--accent)] text-white'
            }`}
            aria-label={`${itemCount} productos en la cesta`}
          >
            {itemCount}
          </span>
        ) : null}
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
