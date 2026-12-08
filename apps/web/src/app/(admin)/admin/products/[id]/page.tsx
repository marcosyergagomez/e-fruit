/**
 * Admin product edit. Callers: /admin/products/[id]. API: GET/PATCH /admin/products/:id.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import {
  ProductStatus,
  SaleMode,
  type ProductStatus as ProductStatusType,
  type SaleMode as SaleModeType,
} from '@e-fruit/shared';
import { api, type CategoryDto, type ProductDto } from '@/lib/api';

export default function AdminEditProductPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<ProductDto | null>(null);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [p, cats] = await Promise.all([
          api.adminGetProduct(params.id),
          api.listCategories(),
        ]);
        if (!cancelled) {
          setProduct(p);
          setCategories(cats.items);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'No se pudo cargar el producto');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!product) return;
    setSaving(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    const imageUrlRaw = String(form.get('imageUrl') ?? '').trim();
    const categoryIdRaw = String(form.get('categoryId') ?? '').trim();
    try {
      await api.adminUpdateProduct(product.id, {
        sku: String(form.get('sku') ?? ''),
        name: String(form.get('name') ?? ''),
        nameEn: String(form.get('nameEn') ?? '').trim(),
        slug: String(form.get('slug') ?? ''),
        description: String(form.get('description') ?? '') || null,
        descriptionEn: String(form.get('descriptionEn') ?? '').trim() || null,
        imageUrl: imageUrlRaw || null,
        categoryId: categoryIdRaw || null,
        saleMode: String(form.get('saleMode') ?? SaleMode.UNIT) as SaleModeType,
        unitLabel: String(form.get('unitLabel') ?? 'ud'),
        priceCents: Number(form.get('priceCents') ?? 0),
        minQty: Number(form.get('minQty') ?? 1),
        stepQty: Number(form.get('stepQty') ?? 1),
        maxQty: String(form.get('maxQty') ?? '').trim() ? Number(form.get('maxQty')) : null,
        status: String(form.get('status') ?? ProductStatus.DRAFT) as ProductStatusType,
      });
      router.push('/admin/products');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar');
      setSaving(false);
    }
  }

  if (!product && !error) {
    return (
      <main className="mx-auto max-w-xl px-6 py-12 text-sm text-[color:var(--muted)]">
        Cargando…
      </main>
    );
  }

  if (!product) {
    return (
      <main className="mx-auto max-w-xl px-6 py-12">
        <p className="text-sm text-red-800">{error}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-12">
      <Link href="/admin/products" className="text-sm text-[color:var(--accent)] hover:underline">
        ← Productos
      </Link>
      <h1 className="mt-6 font-[family-name:var(--font-display)] text-4xl tracking-tight">
        Editar producto
      </h1>
      <form onSubmit={onSubmit} className="mt-8 grid gap-4">
        <label className="grid gap-1 text-sm">
          <span>SKU</span>
          <input
            name="sku"
            required
            defaultValue={product.sku}
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>Nombre ES</span>
          <input
            name="name"
            required
            defaultValue={product.name}
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>Name EN</span>
          <input
            name="nameEn"
            required
            defaultValue={product.nameEn ?? ''}
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>Slug</span>
          <input
            name="slug"
            required
            defaultValue={product.slug}
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>Descripción ES</span>
          <textarea
            name="description"
            rows={3}
            defaultValue={product.description ?? ''}
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>Description EN</span>
          <textarea
            name="descriptionEn"
            rows={3}
            defaultValue={product.descriptionEn ?? ''}
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>URL imagen</span>
          <input
            name="imageUrl"
            type="url"
            defaultValue={product.imageUrl ?? ''}
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>Categoría</span>
          <select
            name="categoryId"
            defaultValue={product.categoryId ?? ''}
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          >
            <option value="">Sin categoría</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          <span>Modo de venta</span>
          <select
            name="saleMode"
            defaultValue={product.saleMode}
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          >
            <option value={SaleMode.UNIT}>UNIT</option>
            <option value={SaleMode.WEIGHT}>WEIGHT</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          <span>Etiqueta unidad</span>
          <input
            name="unitLabel"
            required
            defaultValue={product.unitLabel}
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
            defaultValue={product.priceCents}
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
        <div className="grid grid-cols-3 gap-3">
          <label className="grid gap-1 text-sm">
            <span>minQty</span>
            <input
              name="minQty"
              type="number"
              step="any"
              required
              defaultValue={product.minQty}
              className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span>stepQty</span>
            <input
              name="stepQty"
              type="number"
              step="any"
              required
              defaultValue={product.stepQty}
              className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span>maxQty</span>
            <input
              name="maxQty"
              type="number"
              step="any"
              defaultValue={product.maxQty ?? ''}
              className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
            />
          </label>
        </div>
        <label className="grid gap-1 text-sm">
          <span>Estado</span>
          <select
            name="status"
            defaultValue={product.status}
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          >
            <option value={ProductStatus.DRAFT}>DRAFT</option>
            <option value={ProductStatus.PUBLISHED}>PUBLISHED</option>
            <option value={ProductStatus.OUT_OF_SEASON}>OUT_OF_SEASON</option>
            <option value={ProductStatus.ARCHIVED}>ARCHIVED</option>
          </select>
        </label>
        {error ? <p className="text-sm text-red-800">{error}</p> : null}
        <button
          type="submit"
          disabled={saving}
          className="bg-[color:var(--accent)] px-4 py-2 text-sm text-white disabled:opacity-60"
        >
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
      </form>
    </main>
  );
}
