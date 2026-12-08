'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ProductStatus, SaleMode, toSlug, type ProductStatus as ProductStatusType, type SaleMode as SaleModeType } from '@e-fruit/shared';
import { api } from '@/lib/api';

export default function AdminNewProductPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);

    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') ?? '');
    const saleMode = String(form.get('saleMode') ?? SaleMode.UNIT) as SaleModeType;
    const status = String(form.get('status') ?? ProductStatus.DRAFT) as ProductStatusType;

    try {
      const imageUrl = String(form.get('imageUrl') ?? '').trim();
      await api.adminCreateProduct({
        sku: String(form.get('sku') ?? ''),
        name,
        nameEn: String(form.get('nameEn') ?? '').trim(),
        slug: String(form.get('slug') ?? '') || toSlug(name),
        description: String(form.get('description') ?? '') || undefined,
        descriptionEn: String(form.get('descriptionEn') ?? '').trim() || undefined,
        imageUrl: imageUrl || undefined,
        saleMode,
        unitLabel: String(form.get('unitLabel') ?? (saleMode === SaleMode.WEIGHT ? 'kg' : 'ud')),
        priceCents: Number(form.get('priceCents') ?? 0),
        minQty: Number(form.get('minQty') ?? (saleMode === SaleMode.WEIGHT ? 0.25 : 1)),
        stepQty: Number(form.get('stepQty') ?? (saleMode === SaleMode.WEIGHT ? 0.25 : 1)),
        status,
      });
      router.push('/admin/products');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear el producto');
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-12">
      <Link
        href="/admin/products"
        className="text-sm text-[color:var(--accent)] underline-offset-4 hover:underline"
      >
        ← Productos
      </Link>

      <h1 className="mt-6 font-[family-name:var(--font-display)] text-4xl tracking-tight">
        Nuevo producto
      </h1>

      <form onSubmit={onSubmit} className="mt-8 grid gap-4">
        <label className="grid gap-1 text-sm">
          <span>SKU</span>
          <input
            name="sku"
            required
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>Nombre ES</span>
          <input
            name="name"
            required
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>Name EN</span>
          <input
            name="nameEn"
            required
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>Slug (opcional)</span>
          <input
            name="slug"
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>Descripción ES</span>
          <textarea
            name="description"
            rows={3}
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>Description EN</span>
          <textarea
            name="descriptionEn"
            rows={3}
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>URL imagen (opcional)</span>
          <input
            name="imageUrl"
            type="url"
            placeholder="https://images.unsplash.com/..."
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>Modo de venta</span>
          <select
            name="saleMode"
            defaultValue={SaleMode.UNIT}
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          >
            <option value={SaleMode.UNIT}>UNIT (€/ud)</option>
            <option value={SaleMode.WEIGHT}>WEIGHT (€/kg)</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          <span>Etiqueta de unidad</span>
          <input
            name="unitLabel"
            defaultValue="ud"
            required
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>Precio (céntimos)</span>
          <input
            name="priceCents"
            type="number"
            min={0}
            step={1}
            required
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1 text-sm">
            <span>minQty</span>
            <input
              name="minQty"
              type="number"
              step="any"
              defaultValue={1}
              className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span>stepQty</span>
            <input
              name="stepQty"
              type="number"
              step="any"
              defaultValue={1}
              className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
            />
          </label>
        </div>
        <label className="grid gap-1 text-sm">
          <span>Estado</span>
          <select
            name="status"
            defaultValue={ProductStatus.PUBLISHED}
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          >
            <option value={ProductStatus.DRAFT}>DRAFT</option>
            <option value={ProductStatus.PUBLISHED}>PUBLISHED</option>
            <option value={ProductStatus.OUT_OF_SEASON}>OUT_OF_SEASON</option>
            <option value={ProductStatus.ARCHIVED}>ARCHIVED</option>
          </select>
        </label>

        {error ? (
          <p className="text-sm text-red-800" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={saving}
          className="mt-2 bg-[color:var(--accent)] px-4 py-2 text-sm text-white disabled:opacity-60"
        >
          {saving ? 'Guardando…' : 'Crear'}
        </button>
      </form>
    </main>
  );
}
