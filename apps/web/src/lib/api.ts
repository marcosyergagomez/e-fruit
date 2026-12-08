import type { ProductCreateInput, SaleMode, ProductStatus } from '@e-fruit/shared';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
const DEMO_ADMIN_TOKEN = process.env.NEXT_PUBLIC_DEMO_ADMIN_TOKEN ?? 'demo-admin';

export type ProductDto = {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string | null;
  categoryId: string | null;
  category: { id: string; name: string; slug: string } | null;
  saleMode: SaleMode;
  unitLabel: string;
  priceCents: number;
  minQty: number;
  stepQty: number;
  maxQty: number | null;
  status: ProductStatus;
  sellableQty: number;
  createdAt: string;
  updatedAt: string;
};

export type ProductListResponse = {
  items: ProductDto[];
  total: number;
  page: number;
  pageSize: number;
};

export type CategoryDto = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
};

export type CatalogImportResult = {
  importId: string;
  filename: string;
  totalRows: number;
  successRows: number;
  errorRows: number;
  errors: Array<{ row: number; sku?: string; message: string }>;
};

async function apiFetch<T>(
  path: string,
  init?: RequestInit & { admin?: boolean },
): Promise<T> {
  const headers = new Headers(init?.headers);
  if (!headers.has('Content-Type') && init?.body && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (init?.admin) {
    headers.set('Authorization', `Bearer ${DEMO_ADMIN_TOKEN}`);
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
    cache: 'no-store',
  });

  if (!res.ok) {
    let message = `API ${res.status}`;
    try {
      const payload = (await res.json()) as { error?: { message?: string } };
      if (payload.error?.message) message = payload.error.message;
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

export function formatMoneyCents(cents: number): string {
  return `${(cents / 100).toFixed(2)} €`;
}

export function formatUnitPrice(
  product: Pick<ProductDto, 'priceCents' | 'saleMode' | 'unitLabel'>,
): string {
  const amount = formatMoneyCents(product.priceCents);
  const unit = product.unitLabel || (product.saleMode === 'WEIGHT' ? 'kg' : 'ud');
  return `${amount}/${unit}`;
}

export const api = {
  listPublishedProducts: () => apiFetch<ProductListResponse>('/products'),
  getProductBySlug: (slug: string) => apiFetch<ProductDto>(`/products/${slug}`),
  listCategories: () => apiFetch<{ items: CategoryDto[] }>('/categories'),
  adminListProducts: () =>
    apiFetch<ProductListResponse>('/admin/products', { admin: true }),
  adminCreateProduct: (body: ProductCreateInput) =>
    apiFetch<ProductDto>('/admin/products', {
      method: 'POST',
      admin: true,
      body: JSON.stringify(body),
    }),
  adminImportCatalog: async (csvText: string, filename = 'catalog.csv') => {
    return apiFetch<CatalogImportResult>('/admin/catalog/import', {
      method: 'POST',
      admin: true,
      headers: {
        'Content-Type': 'text/csv',
        'x-filename': filename,
      },
      body: csvText,
    });
  },
};
