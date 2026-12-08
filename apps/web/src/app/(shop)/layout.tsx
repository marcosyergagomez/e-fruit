/**
 * Shop shell with sticky header + footer. Wraps catalog/cart/checkout/orders.
 * User: "Aplica correcciones TODO esto" — richer header + SiteFooter.
 */
import { ShopNav } from '@/components/shop-nav';
import { SiteFooter } from '@/components/site-footer';

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col text-[color:var(--foreground)]">
      <header className="sticky top-0 z-40 border-b border-[color:var(--muted)]/20 bg-[color:var(--background)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
          <ShopNav brandWeight />
        </div>
      </header>
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  );
}
