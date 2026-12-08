'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { api, type CatalogImportResult } from '@/lib/api';

const SAMPLE_CSV = `sku,name,category,saleMode,unitLabel,priceCents,stock,expiresAt,status
FRUT-PERA-01,Pera Conference,Frutas,UNIT,ud,55,80,,PUBLISHED
FRUT-TOM-01,Tomate raf,Verduras,WEIGHT,kg,450,25,2026-04-01T00:00:00.000Z,PUBLISHED
`;

export default function AdminImportPage() {
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [filename, setFilename] = useState('catalog.csv');
  const [result, setResult] = useState<CatalogImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onFileChange(file: File | null) {
    if (!file) return;
    setFilename(file.name);
    setCsvText(await file.text());
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await api.adminImportCatalog(csvText, filename);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de importación');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Link
        href="/admin/products"
        className="text-sm text-[color:var(--accent)] underline-offset-4 hover:underline"
      >
        ← Productos
      </Link>

      <h1 className="mt-6 font-[family-name:var(--font-display)] text-4xl tracking-tight">
        Importar catálogo CSV
      </h1>
      <p className="mt-2 text-sm text-[color:var(--muted)]">
        Columnas: sku, name, category, saleMode, unitLabel, priceCents, stock, expiresAt?,
        status?
      </p>

      <form onSubmit={onSubmit} className="mt-8 grid gap-4">
        <label className="grid gap-1 text-sm">
          <span>Archivo CSV</span>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => void onFileChange(e.target.files?.[0] ?? null)}
          />
        </label>

        <label className="grid gap-1 text-sm">
          <span>Contenido</span>
          <textarea
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            rows={12}
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2 font-mono text-xs"
          />
        </label>

        {error ? (
          <p className="text-sm text-red-800" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading || !csvText.trim()}
          className="bg-[color:var(--accent)] px-4 py-2 text-sm text-white disabled:opacity-60"
        >
          {loading ? 'Importando…' : 'Importar'}
        </button>
      </form>

      {result ? (
        <section className="mt-10" aria-live="polite">
          <h2 className="text-lg font-medium">Resultado</h2>
          <p className="mt-2 text-sm text-[color:var(--muted)]">
            {result.successRows}/{result.totalRows} filas OK · {result.errorRows} errores · id{' '}
            {result.importId}
          </p>
          {result.errors.length > 0 ? (
            <ul className="mt-4 space-y-2 text-sm">
              {result.errors.map((err) => (
                <li key={`${err.row}-${err.sku ?? ''}-${err.message}`} className="text-red-800">
                  Fila {err.row}
                  {err.sku ? ` (${err.sku})` : ''}: {err.message}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-[color:var(--accent)]">Sin errores por fila.</p>
          )}
        </section>
      ) : null}
    </main>
  );
}
