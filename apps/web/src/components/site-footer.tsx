/**
 * Storefront footer with demo hours / delivery zone. Callers: shop layout, home.
 * User: "UPDATE apps/web/src/components/site-footer.tsx to use useLocale (make client) for footer copy"
 */
'use client';

import Link from 'next/link';
import { useLocale } from '@/components/locale-provider';

function Lines({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <>
      {lines.map((line, index) => (
        <span key={line}>
          {line}
          {index < lines.length - 1 ? <br /> : null}
        </span>
      ))}
    </>
  );
}

export function SiteFooter() {
  const { t } = useLocale();

  return (
    <footer className="mt-auto border-t border-[color:var(--muted)]/20 bg-white/40">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 text-sm sm:grid-cols-3 sm:px-6">
        <div>
          <p className="font-[family-name:var(--font-display)] text-base tracking-tight">
            e-fruit
          </p>
          <p className="mt-2 text-[color:var(--muted)]">{t.footerDemo}</p>
        </div>
        <div>
          <p className="font-medium">{t.footerHours}</p>
          <p className="mt-2 text-[color:var(--muted)]">
            <Lines text={t.footerHoursBody} />
          </p>
        </div>
        <div>
          <p className="font-medium">{t.footerDelivery}</p>
          <p className="mt-2 text-[color:var(--muted)]">
            <Lines text={t.footerDeliveryBody} />
          </p>
          <Link
            href="/catalog"
            className="mt-3 inline-block text-[color:var(--accent)] underline-offset-4 hover:underline"
          >
            {t.seeCatalog}
          </Link>
        </div>
      </div>
    </footer>
  );
}
