/**
 * Localized hero copy + CTAs for the home page. Caller: app/page.tsx.
 * User: "make a small client HomeHero ... for heroTagline/CTAs using useLocale; keep visual structure"
 */
'use client';

import Link from 'next/link';
import { useLocale } from '@/components/locale-provider';

export function HomeHero() {
  const { t } = useLocale();

  return (
    <div className="mt-auto max-w-xl pb-8 text-white">
      <h1 className="font-[family-name:var(--font-display)] text-5xl leading-none tracking-tight sm:text-7xl">
        e-fruit
      </h1>
      <p className="mt-5 max-w-md text-base text-white/85 sm:text-lg">{t.heroTagline}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/catalog"
          className="bg-[color:var(--accent)] px-5 py-2.5 text-sm text-white transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {t.seeCatalogCta}
        </Link>
        <Link
          href="/cart"
          className="border border-white/70 px-5 py-2.5 text-sm text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {t.goToCartCta}
        </Link>
      </div>
    </div>
  );
}
