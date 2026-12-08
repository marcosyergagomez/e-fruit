import { ShopNav } from '@/components/shop-nav';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export default function Home() {
  return (
    <main className="min-h-screen px-6 py-16 text-[color:var(--foreground)]">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <p className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">Demo portfolio</p>
        <h1 className="font-[family-name:var(--font-display)] text-5xl leading-none tracking-tight sm:text-6xl">
          e-fruit
        </h1>
        <p className="max-w-xl text-lg text-[color:var(--muted)]">
          Plantilla de e-commerce de productos frescos. Fase 1C: catálogo rico, cesta (unidad/peso),
          checkout simulado, rate limit demo y smoke E2E local.
        </p>
        <ShopNav showBrand={false} />
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-[color:var(--muted)]">Storefront</dt>
            <dd>http://localhost:3000</dd>
          </div>
          <div>
            <dt className="text-[color:var(--muted)]">API</dt>
            <dd>{apiUrl}/health</dd>
          </div>
        </dl>
      </div>
    </main>
  );
}
