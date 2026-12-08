/**
 * Shop shell with consistent nav. Wraps catalog/cart/checkout/orders.
 * Phase 1C demo polish.
 * Callers: Next.js App Router for routes under (shop)/*.
 * User instruction: "Demo polish: consistent nav on shop pages (Catálogo, Cesta, Admin)"
 */
import { ShopNav } from '@/components/shop-nav';

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen text-[color:var(--foreground)]">
      <header className="border-b border-[color:var(--muted)]/20">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
          <ShopNav />
        </div>
      </header>
      {children}
    </div>
  );
}
