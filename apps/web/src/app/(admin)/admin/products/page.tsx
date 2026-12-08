'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, formatUnitPrice, type ProductDto } from '@/lib/api';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const result = await api.adminListProducts();
        if (!cancelled) setProducts(result.items);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Error al cargar productos');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-[color:var(--muted)]">Admin</p>
          <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-tight">
            Productos
          </h1>
        </div>
        <Link
          href="/admin/products/new"
          className="bg-[color:var(--accent)] px-4 py-2 text-sm text-white"
        >
          Crear producto
        </Link>
      </header>

      {loading ? <p className="text-sm text-[color:var(--muted)]">Cargando…</p> : null}
      {error ? (
        <p className="text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}

      {!loading && !error ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[color:var(--muted)]/30 text-[color:var(--muted)]">
                <th className="py-2 pr-3 font-medium">SKU</th>
                <th className="py-2 pr-3 font-medium">Nombre</th>
                <th className="py-2 pr-3 font-medium">Modo</th>
                <th className="py-2 pr-3 font-medium">Precio</th>
                <th className="py-2 pr-3 font-medium">Stock</th>
                <th className="py-2 pr-3 font-medium">Estado</th>
                <th className="py-2 font-medium"> </th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-[color:var(--muted)]/15">
                  <td className="py-3 pr-3 font-mono text-xs">{p.sku}</td>
                  <td className="py-3 pr-3">{p.name}</td>
                  <td className="py-3 pr-3">{p.saleMode}</td>
                  <td className="py-3 pr-3">{formatUnitPrice(p)}</td>
                  <td className="py-3 pr-3">
                    {p.sellableQty} {p.unitLabel}
                  </td>
                  <td className="py-3 pr-3">{p.status}</td>
                  <td className="py-3">
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="text-[color:var(--accent)] hover:underline"
                    >
                      Editar
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {products.length === 0 ? (
            <p className="mt-4 text-[color:var(--muted)]">Sin productos.</p>
          ) : null}
        </div>
      ) : null}
    </main>
  );
}
