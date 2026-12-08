/**
 * Catalog route: fetches products/categories, delegates localized UI to CatalogClient.
 * API: GET /products (saleMode, sort=featured), /categories.
 * User: "Prefer one client CatalogClient.tsx that takes products, categories, filters."
 */
import type { SaleMode } from '@e-fruit/shared';
import { CatalogClient } from '@/components/catalog-client';
import { api, type CategoryDto, type ProductDto } from '@/lib/api';

export const dynamic = 'force-dynamic';

type Props = {
  searchParams: Promise<{ categoryId?: string; q?: string; saleMode?: string }>;
};

export default async function CatalogPage({ searchParams }: Props) {
  const params = await searchParams;
  const categoryId = params.categoryId?.trim() || undefined;
  const q = params.q?.trim() || undefined;
  const saleModeRaw = params.saleMode?.trim();
  const saleMode: SaleMode | undefined =
    saleModeRaw === 'UNIT' || saleModeRaw === 'WEIGHT' ? saleModeRaw : undefined;

  let products: ProductDto[] = [];
  let categories: CategoryDto[] = [];
  let total = 0;
  let error: string | null = null;

  try {
    const [productResult, categoryResult] = await Promise.all([
      api.listPublishedProducts({
        pageSize: 50,
        categoryId,
        q,
        saleMode,
        sort: 'featured',
      }),
      api.listCategories(),
    ]);
    products = productResult.items;
    total = productResult.total;
    categories = categoryResult.items;
  } catch (err) {
    // '' lets the client fall back to the localized generic message.
    error = err instanceof Error ? err.message : '';
  }

  return (
    <CatalogClient
      products={products}
      categories={categories}
      total={total}
      filters={{ categoryId, q, saleMode }}
      error={error}
    />
  );
}
