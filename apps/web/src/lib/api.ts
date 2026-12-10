/**
 * HTTP client for storefront/admin. Callers: catalog, cart, checkout, admin, login.
 * Auth: session bearer (preferred) — no NEXT_PUBLIC admin token in browser.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
import type {
  ProductCreateInput,
  ProductUpdateInput,
  SaleMode,
  ProductStatus,
  OrderStatus,
} from '@e-fruit/shared';
import { clearGuestKey, ensureGuestKey, setGuestKey } from './guest-key';
import { clearSession, getSessionToken, setSession, type SessionUser } from './session';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export type ProductDto = {
  id: string;
  sku: string;
  name: string;
  nameEn: string | null;
  slug: string;
  description: string | null;
  descriptionEn: string | null;
  imageUrl: string | null;
  categoryId: string | null;
  category: { id: string; name: string; nameEn: string | null; slug: string } | null;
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
  nameEn: string | null;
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
    nameEn: string | null;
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

export type OrderItemDto = {
  id: string;
  productId: string;
  productName: string;
  saleMode: SaleMode;
  unitLabel: string;
  quantity: number;
  fulfilledQuantity: number | null;
  billedQuantity: number;
  unitPriceCents: number;
  lineCents: number;
  isEstimate: boolean;
};

export type OrderDto = {
  id: string;
  orderNumber: string;
  accessToken: string;
  guestEmail: string | null;
  userId?: string | null;
  status: string;
  subtotalCents: number;
  totalCents: number;
  hasEstimatedPrices: boolean;
  items: OrderItemDto[];
  payment: {
    provider: string;
    status: string;
    amountCents: number;
  } | null;
  createdAt: string;
};

export type MockEmailDto = {
  id: string;
  to: string;
  subject: string;
  template: string;
  payload: {
    orderNumber?: string;
    accessToken?: string;
    totalCents?: number;
  };
  createdAt: string;
};

export type OrderListResponse = {
  items: OrderDto[];
  total: number;
  page: number;
  pageSize: number;
};

type FetchInit = RequestInit & {
  admin?: boolean;
  guest?: boolean;
  auth?: boolean;
};

async function apiFetch<T>(path: string, init?: FetchInit, retried = false): Promise<T> {
  const headers = new Headers(init?.headers);
  if (!headers.has('Content-Type') && init?.body && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const sessionToken = getSessionToken();
  if ((init?.admin || init?.auth || init?.guest) && sessionToken) {
    headers.set('Authorization', `Bearer ${sessionToken}`);
  }

  if (init?.guest) {
    const guestKey = ensureGuestKey();
    if (guestKey) headers.set('x-guest-key', guestKey);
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
    if (
      init?.guest &&
      !retried &&
      res.status === 400 &&
      /guest-key/i.test(message)
    ) {
      clearGuestKey();
      return apiFetch<T>(path, init, true);
    }
    if (res.status === 401 && (init?.admin || init?.auth || init?.guest)) {
      clearSession();
      if (init?.guest && !retried) {
        return apiFetch<T>(path, init, true);
      }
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
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100);
}

export function formatUnitPrice(
  product: Pick<ProductDto, 'priceCents' | 'saleMode' | 'unitLabel'>,
): string {
  const amount = formatMoneyCents(product.priceCents);
  const unit = product.unitLabel || (product.saleMode === 'WEIGHT' ? 'kg' : 'ud');
  return `${amount}/${unit}`;
}

export const api = {
  login: async (email: string, password: string) => {
    const result = await apiFetch<{ token: string; user: SessionUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setSession(result.token, result.user);
    return result;
  },
  me: () => apiFetch<{ user: SessionUser }>('/auth/me', { auth: true }),
  listPublishedProducts: (query?: {
    page?: number;
    pageSize?: number;
    categoryId?: string;
    q?: string;
    saleMode?: SaleMode;
    sort?: 'featured' | 'name' | 'price_asc' | 'price_desc';
  }) => {
    const params = new URLSearchParams();
    if (query?.page) params.set('page', String(query.page));
    if (query?.pageSize) params.set('pageSize', String(query.pageSize));
    if (query?.categoryId) params.set('categoryId', query.categoryId);
    if (query?.q) params.set('q', query.q);
    if (query?.saleMode) params.set('saleMode', query.saleMode);
    if (query?.sort) params.set('sort', query.sort);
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
  checkout: (guestEmail?: string, idempotencyKey?: string) =>
    apiFetch<OrderDto>('/checkout', {
      method: 'POST',
      guest: true,
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
      body: JSON.stringify(guestEmail ? { guestEmail } : {}),
    }),
  getOrder: (orderNumber: string, accessToken: string) =>
    apiFetch<OrderDto>(
      `/orders/${encodeURIComponent(orderNumber)}?token=${encodeURIComponent(accessToken)}`,
    ),
  adminListProducts: () =>
    apiFetch<ProductListResponse>('/admin/products', { admin: true }),
  adminGetProduct: (id: string) =>
    apiFetch<ProductDto>(`/admin/products/${id}`, { admin: true }),
  adminCreateProduct: (body: ProductCreateInput) =>
    apiFetch<ProductDto>('/admin/products', {
      method: 'POST',
      admin: true,
      body: JSON.stringify(body),
    }),
  adminUpdateProduct: (id: string, body: ProductUpdateInput) =>
    apiFetch<ProductDto>(`/admin/products/${id}`, {
      method: 'PATCH',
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
  adminListOrders: (query?: { status?: OrderStatus; page?: number }) => {
    const params = new URLSearchParams();
    if (query?.status) params.set('status', query.status);
    if (query?.page) params.set('page', String(query.page));
    const qs = params.toString();
    return apiFetch<OrderListResponse>(`/admin/orders${qs ? `?${qs}` : ''}`, {
      admin: true,
    });
  },
  adminGetOrder: (id: string) =>
    apiFetch<OrderDto>(`/admin/orders/${id}`, { admin: true }),
  adminUpdateOrderStatus: (id: string, status: string) =>
    apiFetch<OrderDto>(`/admin/orders/${id}/status`, {
      method: 'PATCH',
      admin: true,
      body: JSON.stringify({ status }),
    }),
  adminAdjustWeight: (orderId: string, itemId: string, fulfilledQuantity: number) =>
    apiFetch<OrderDto>(`/admin/orders/${orderId}/items/${itemId}/weight`, {
      method: 'POST',
      admin: true,
      body: JSON.stringify({ fulfilledQuantity }),
    }),
  adminListEmails: (limit = 50) =>
    apiFetch<{ items: MockEmailDto[] }>(`/admin/emails?limit=${limit}`, { admin: true }),
};

export type ChatCitation = {
  title: string;
  sourceType: string;
  sourceId: string;
};

export type ChatStreamEvent =
  | { type: 'status'; status: 'thinking' | 'tools' | 'answering' }
  | { type: 'citations'; items: ChatCitation[] }
  | { type: 'token'; text: string }
  | { type: 'done' }
  | { type: 'error'; message: string; code?: string };

/** SSE client for El Frutero. Sends session Bearer when present. */
export async function streamFruteroChat(
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  onEvent: (event: ChatStreamEvent) => void,
  signal?: AbortSignal,
): Promise<void> {
  const headers = new Headers({
    'Content-Type': 'application/json',
    Accept: 'text/event-stream',
  });
  const sessionToken = getSessionToken();
  if (sessionToken) {
    headers.set('Authorization', `Bearer ${sessionToken}`);
  }

  const res = await fetch(`${API_URL}/chat`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ messages }),
    signal,
    cache: 'no-store',
  });

  if (!res.ok || !res.body) {
    let message = `API ${res.status}`;
    try {
      const payload = (await res.json()) as { error?: { message?: string } };
      if (payload.error?.message) message = payload.error.message;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split('\n\n');
    buffer = parts.pop() ?? '';
    for (const part of parts) {
      const line = part
        .split('\n')
        .map((l) => l.trim())
        .find((l) => l.startsWith('data:'));
      if (!line) continue;
      const raw = line.slice(5).trim();
      if (!raw) continue;
      try {
        onEvent(JSON.parse(raw) as ChatStreamEvent);
      } catch {
        // ignore malformed chunks
      }
    }
  }
}
