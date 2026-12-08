/**
 * Storefront home with full-bleed produce hero. Callers: route /.
 * User: "make a small client HomeHero ... for heroTagline/CTAs using useLocale; keep visual structure"
 */
import { HomeHero } from '@/components/home-hero';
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
        <div className="relative z-10 mx-auto flex min-h-[88vh] max-w-5xl flex-col px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
          <ShopNav tone="light" />
          <HomeHero />
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
