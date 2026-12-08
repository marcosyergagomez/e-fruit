/**
 * Shared storefront nav: ES/EN toggle + cart icon with badge and money total.
 * Callers: (shop)/layout, home.
 * User: "Show ES/EN toggle buttons ... Cart link to /cart with CartIcon + badge count + formatMoney(subtotalCents, locale)"
 */
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CartIcon } from '@/components/cart-icon';
import { useCart } from '@/components/cart-provider';
import { useLocale } from '@/components/locale-provider';
import { formatMoney, type Locale } from '@/lib/i18n';
import { clearSession, getSessionUser, type SessionUser } from '@/lib/session';

type Props = {
  showBrand?: boolean;
  /** Heavier display weight for shop header brand. */
  brandWeight?: boolean;
  /** light = on dark hero backgrounds */
  tone?: 'default' | 'light';
};

const LOCALE_OPTIONS: ReadonlyArray<{ value: Locale; label: string; aria: string }> = [
  { value: 'es', label: 'ES', aria: 'Español' },
  { value: 'en', label: 'EN', aria: 'English' },
];

export function ShopNav({ showBrand = true, brandWeight = false, tone = 'default' }: Props) {
  const router = useRouter();
  const { itemCount, subtotalCents } = useCart();
  const { t, locale, setLocale } = useLocale();
  const [user, setUser] = useState<SessionUser | null>(null);
  const light = tone === 'light';

  const brandClass = light ? 'text-white' : 'text-[color:var(--foreground)]';
  const linkClass = light
    ? 'text-white/90 underline-offset-4 hover:underline'
    : 'text-[color:var(--accent)] underline-offset-4 hover:underline';
  const mutedClass = light
    ? 'text-white/75 underline-offset-4 hover:underline'
    : 'text-[color:var(--muted)] underline-offset-4 hover:underline';
  const cartClass = light
    ? 'border-white/40 text-white hover:bg-white/10'
    : 'border-[color:var(--muted)]/30 text-[color:var(--foreground)] hover:border-[color:var(--accent)]';
  const badgeClass = light
    ? 'bg-white text-[color:var(--foreground)]'
    : 'bg-[color:var(--accent)] text-white';
  const toggleGroupClass = light ? 'border-white/40' : 'border-[color:var(--muted)]/30';

  useEffect(() => {
    setUser(getSessionUser());
  }, []);

  function logout() {
    clearSession();
    setUser(null);
    router.push('/');
    router.refresh();
  }

  function toggleClass(active: boolean): string {
    if (active) {
      return light
        ? 'bg-white text-[color:var(--foreground)]'
        : 'bg-[color:var(--accent)] text-white';
    }
    return light ? 'text-white/80 hover:bg-white/10' : 'text-[color:var(--muted)] hover:bg-black/5';
  }

  return (
    <nav
      className="flex w-full items-center justify-between gap-2 text-sm sm:gap-4"
      aria-label={t.navLabel}
    >
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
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
        <Link href="/catalog" className={`hidden sm:inline ${linkClass}`}>
          {t.catalog}
        </Link>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div
          className={`inline-flex overflow-hidden rounded-md border ${toggleGroupClass}`}
          role="group"
          aria-label={t.language}
        >
          {LOCALE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setLocale(option.value)}
              aria-pressed={locale === option.value}
              aria-label={option.aria}
              className={`px-2 py-1.5 text-xs font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--accent)] ${toggleClass(
                locale === option.value,
              )}`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <Link
          href="/cart"
          className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1.5 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--accent)] ${cartClass}`}
          aria-label={
            itemCount > 0
              ? `${t.cart}: ${t.cartItemsLabel(itemCount)}, ${formatMoney(subtotalCents, locale)}`
              : t.cart
          }
        >
          <span className="relative inline-flex">
            <CartIcon className="h-5 w-5" />
            {itemCount > 0 ? (
              <span
                className={`absolute -right-2 -top-2 inline-flex min-w-[1.1rem] items-center justify-center rounded-full px-1 text-[0.65rem] font-medium leading-4 tabular-nums ${badgeClass}`}
                aria-hidden
              >
                {itemCount}
              </span>
            ) : null}
          </span>
          <span className="text-xs font-medium tabular-nums sm:text-sm">
            {formatMoney(subtotalCents, locale)}
          </span>
        </Link>

        {user?.role === 'ADMIN' ? (
          <Link href="/admin/orders" className={`hidden sm:inline ${linkClass}`}>
            {t.admin}
          </Link>
        ) : null}
        {user ? (
          <button type="button" onClick={logout} className={`hidden sm:inline ${mutedClass}`}>
            {t.logout} ({user.name ?? user.email})
          </button>
        ) : (
          <Link href="/login" className={`hidden sm:inline ${mutedClass}`}>
            {t.login}
          </Link>
        )}
      </div>
    </nav>
  );
}
