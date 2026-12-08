/**
 * Storefront home with full-bleed produce hero. Callers: route /.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
import Link from 'next/link';
import { ShopNav } from '@/components/shop-nav';
import { SiteFooter } from '@/components/site-footer';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=1800&q=80';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col text-[color:var(--foreground)]">
      <section className="relative min-h-[88vh] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${HERO_IMAGE})` }}
          aria-hidden
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a2418]/92 via-[#1a2418]/70 to-[#1a2418]/25" />
        <div className="relative z-10 mx-auto flex min-h-[88vh] max-w-5xl flex-col px-6 pb-16 pt-8">
          <ShopNav tone="light" />
          <div className="mt-auto max-w-xl pb-8 text-white">
            <h1 className="font-[family-name:var(--font-display)] text-5xl leading-none tracking-tight sm:text-7xl">
              e-fruit
            </h1>
            <p className="mt-5 max-w-md text-base text-white/85 sm:text-lg">
              Fresco por unidad o por peso. Elige, llena la cesta y confirma con pago simulado.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/catalog"
                className="bg-[color:var(--accent)] px-5 py-2.5 text-sm text-white transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Ver catálogo
              </Link>
              <Link
                href="/cart"
                className="border border-white/70 px-5 py-2.5 text-sm text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Ir a la cesta
              </Link>
            </div>
          </div>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
