/**
 * Cart context + add-to-cart toast. Callers: root layout, ShopNav, add/cart flows.
 * User: "Aplica correcciones TODO esto" — CartProvider, badge, notifyAdded toast.
 */
'use client';

import Link from 'next/link';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { api } from '@/lib/api';

type CartContextValue = {
  /** Unique product lines in the cart (badge). */
  itemCount: number;
  refreshCart: () => Promise<void>;
  notifyAdded: (productName: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [itemCount, setItemCount] = useState(0);
  const [toastName, setToastName] = useState<string | null>(null);

  const refreshCart = useCallback(async () => {
    try {
      const cart = await api.getCart();
      setItemCount(cart.items.length);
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

  return (
    <CartContext.Provider value={{ itemCount, refreshCart, notifyAdded }}>
      {children}
      {toastName ? (
        <div
          className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-lg bg-[color:var(--foreground)] px-4 py-3 text-sm text-white shadow-lg"
          role="status"
          aria-live="polite"
        >
          <span>Añadido · {toastName}</span>
          <Link
            href="/cart"
            className="underline underline-offset-4 hover:text-white/90"
          >
            Ver cesta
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
