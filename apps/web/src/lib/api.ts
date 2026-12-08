/**
 * HTTP client for storefront/admin. Callers: catalog pages, cart/checkout UI, admin.
 * Phase 1B: cart + checkout helpers with x-guest-key. No secrets in repo.
 * User: Implement Phase 1B (cart + simulated checkout)… continue under their authorship.
 */
import type { ProductCreateInput, SaleMode, ProductStatus } from '@e-fruit/shared';
import { ensureGuestKey, setGuestKey } from './guest-key';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
const DEMO_ADMIN_TOKEN = process.env.NEXT_PUBLIC_DEMO_ADMIN_TOKEN ?? 'demo-admin';

export type ProductDto = {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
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

export type CartItemDto = {
  productId: string;
  quantity: number;
  lineCents: number;
  isEstimate: boolean;
  product: {
    id: string;
    sku: string;
    name: string;
    slug: string;
    imageUrl: string | null;
    saleMode: SaleMode;
    unitLabel: string;
    priceCents: number;
    minQty: number;
    stepQty: number;
    maxQty: number | null;
  };
};

export type CartDto = {
  id: string;
  guestKey: string | null;
  userId: string | null;
  items: CartItemDto[];
  subtotalCents: number;
  hasEstimatedPrices: boolean;
};

export type OrderDto = {
  id: string;
  orderNumber: string;
  guestEmail: string | null;
  status: string;
  subtotalCents: number;
  totalCents: number;
  items: Array<{
    productId: string;
    productName: string;
    saleMode: SaleMode;
    unitLabel: string;
    quantity: number;
    unitPriceCents: number;
    lineCents: number;
    isEstimate: boolean;
  }>;
  payment: {
    provider: string;
    status: string;
    amountCents: number;
  } | null;
  createdAt: string;
};

async function apiFetch<T>(
  path: string,
  init?: RequestInit & { admin?: boolean; guest?: boolean },
): Promise<T> {
  const headers = new Headers(init?.headers);
  if (!headers.has('Content-Type') && init?.body && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (init?.admin) {
    headers.set('Authorization', `Bearer ${DEMO_ADMIN_TOKEN}`);
  }
  if (init?.guest) {
    headers.set('x-guest-key', ensureGuestKey());
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
    cache: 'no-store',
  });

  const responseGuestKey = res.headers.get('x-guest-key');
  if (responseGuestKey) {
    setGuestKey(responseGuestKey);
  }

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

  const data = (await res.json()) as T & { guestKey?: string | null };
  if (data && typeof data === 'object' && 'guestKey' in data && data.guestKey) {
    setGuestKey(data.guestKey);
  }

  return data;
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
  listPublishedProducts: (query?: { page?: number; pageSize?: number }) => {
    const params = new URLSearchParams();
    if (query?.page) params.set('page', String(query.page));
    if (query?.pageSize) params.set('pageSize', String(query.pageSize));
    const qs = params.toString();
    return apiFetch<ProductListResponse>(`/products${qs ? `?${qs}` : ''}`);
  },
  getProductBySlug: (slug: string) => apiFetch<ProductDto>(`/products/${slug}`),
  listCategories: () => apiFetch<{ items: CategoryDto[] }>('/categories'),
  getCart: () => apiFetch<CartDto>('/cart', { guest: true }),
  addCartItem: (productId: string, quantity: number) =>
    apiFetch<CartDto>('/cart/items', {
      method: 'POST',
      guest: true,
      body: JSON.stringify({ productId, quantity }),
    }),
  updateCartItem: (productId: string, quantity: number) =>
    apiFetch<CartDto>(`/cart/items/${productId}`, {
      method: 'PATCH',
      guest: true,
      body: JSON.stringify({ quantity }),
    }),
  removeCartItem: (productId: string) =>
    apiFetch<CartDto>(`/cart/items/${productId}`, {
      method: 'DELETE',
      guest: true,
    }),
  checkout: (guestEmail?: string) =>
    apiFetch<OrderDto>('/checkout', {
      method: 'POST',
      guest: true,
      body: JSON.stringify(guestEmail ? { guestEmail } : {}),
    }),
  getOrder: (orderNumber: string) => apiFetch<OrderDto>(`/orders/${orderNumber}`),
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
