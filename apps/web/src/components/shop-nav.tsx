/**
 * Shared storefront nav. Callers: (shop)/layout, home.
 * Phase 1C demo polish: Catálogo / Cesta / Admin.
 */
import Link from 'next/link';

const links = [
  { href: '/catalog', label: 'Catálogo' },
  { href: '/cart', label: 'Cesta' },
  { href: '/admin/products', label: 'Admin' },
] as const;

type Props = {
  /** Optional brand link back to home. */
  showBrand?: boolean;
};

export function ShopNav({ showBrand = true }: Props) {
  return (
    <nav
      className="flex flex-wrap items-center gap-4 text-sm"
      aria-label="Navegación de tienda"
    >
      {showBrand ? (
        <Link
          href="/"
          className="font-[family-name:var(--font-display)] text-base tracking-tight text-[color:var(--foreground)]"
        >
          e-fruit
        </Link>
      ) : null}
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="text-[color:var(--accent)] underline-offset-4 hover:underline"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
