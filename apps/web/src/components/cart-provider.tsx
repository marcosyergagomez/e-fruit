/**
 * Cart context + add-to-cart toast. Callers: root layout, ShopNav, add/cart flows.
 * User: "Track itemCount AND subtotalCents from api.getCart() - Toast uses t.added / t.viewCart"
 */
'use client';

import Link from 'next/link';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useLocale } from '@/components/locale-provider';
import { api } from '@/lib/api';

type CartContextValue = {
  /** Unique product lines in the cart (badge). */
  itemCount: number;
  /** Cart subtotal in cents, as returned by the API (never recomputed client-side). */
  subtotalCents: number;
  refreshCart: () => Promise<void>;
  notifyAdded: (productName: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { t } = useLocale();
  const [itemCount, setItemCount] = useState(0);
  const [subtotalCents, setSubtotalCents] = useState(0);
  const [toastName, setToastName] = useState<string | null>(null);

  const refreshCart = useCallback(async () => {
    try {
      const cart = await api.getCart();
      setItemCount(cart.items.length);
      setSubtotalCents(cart.subtotalCents);
    } catch {
      // ignore mount / network errors
    }
  }, []);

  const notifyAdded = useCallback((productName: string) => {
    setToastName(productName);
  }, []);

  useEffect(() => {
    void refreshCart();
  }, [refreshCart]);

  useEffect(() => {
    if (!toastName) return;
    const timer = setTimeout(() => setToastName(null), 3000);
    return () => clearTimeout(timer);
  }, [toastName]);

  const value = useMemo(
    () => ({ itemCount, subtotalCents, refreshCart, notifyAdded }),
    [itemCount, subtotalCents, refreshCart, notifyAdded],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      {toastName ? (
        <div
          className="fixed inset-x-4 bottom-24 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-lg bg-[color:var(--foreground)] px-4 py-3 text-sm text-white shadow-lg sm:inset-x-auto sm:bottom-4 sm:left-1/2 sm:w-auto sm:-translate-x-1/2 md:bottom-4"
          role="status"
          aria-live="polite"
        >
          <span className="min-w-0 truncate">
            {t.added} · {toastName}
          </span>
          <Link
            href="/cart"
            className="shrink-0 underline underline-offset-4 hover:text-white/90"
          >
            {t.viewCart}
          </Link>
        </div>
      ) : null}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
