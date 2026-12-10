/**
 * Read-only Gemini function declarations + executors with role authz.
 * Callers: chat-agent-service. Never mutates cart/stock/orders.
 */
import type { FunctionDeclaration } from '@google/generative-ai';
import { SchemaType } from '@google/generative-ai';
import { ForbiddenError } from '../domain/errors.js';
import { productService } from './product-service.js';
import { customerOrderService } from './customer-order-service.js';
import { orderFulfillmentService } from './order-fulfillment-service.js';
import { DocumentChunkSource, prisma } from '@e-fruit/db';
import type { ChatActor } from './chat-actor.js';
import { redactEmail, stripAccessToken } from './chat-pii.js';

export const chatToolDeclarations: FunctionDeclaration[] = [
  {
    name: 'search_products',
    description:
      'Search published catalog products by free text. Returns name, price, sellable stock, sale mode.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        q: { type: SchemaType.STRING, description: 'Search query (fruit name, category, etc.)' },
        pageSize: { type: SchemaType.NUMBER, description: 'Max results (1-20)' },
      },
      required: ['q'],
    },
  },
  {
    name: 'get_product',
    description: 'Get one published product by slug with live price and sellable stock.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        slug: { type: SchemaType.STRING, description: 'Product slug' },
      },
      required: ['slug'],
    },
  },
  {
    name: 'get_delivery_info',
    description: 'Load delivery / SLA demo policy text (zones, time windows, same-day rules).',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {},
    },
  },
  {
    name: 'list_my_orders',
    description:
      'List orders for the signed-in customer only. Requires CUSTOMER session. Never use for other users.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        page: { type: SchemaType.NUMBER },
        pageSize: { type: SchemaType.NUMBER },
      },
    },
  },
  {
    name: 'get_my_order',
    description: 'Get one order belonging to the signed-in customer by orderNumber.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        orderNumber: { type: SchemaType.STRING },
      },
      required: ['orderNumber'],
    },
  },
  {
    name: 'admin_list_orders',
    description: 'Admin-only: list customer orders with optional status filter.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        status: { type: SchemaType.STRING, description: 'Order status enum if filtering' },
        page: { type: SchemaType.NUMBER },
        pageSize: { type: SchemaType.NUMBER },
      },
    },
  },
  {
    name: 'admin_get_order',
    description: 'Admin-only: get any order by internal id.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        id: { type: SchemaType.STRING, description: 'Order cuid' },
      },
      required: ['id'],
    },
  },
];

function declarationsForActor(actor: ChatActor): FunctionDeclaration[] {
  return chatToolDeclarations.filter((tool) => {
    if (tool.name.startsWith('admin_')) return actor.role === 'ADMIN';
    if (tool.name === 'list_my_orders' || tool.name === 'get_my_order') {
      return actor.role === 'CUSTOMER' || actor.role === 'ADMIN';
    }
    return true;
  });
}

export function toolDeclarationsForActor(actor: ChatActor): FunctionDeclaration[] {
  return declarationsForActor(actor);
}

/** Pure allowlist check for tests (no I/O). */
export function isToolAllowedForActor(toolName: string, actor: ChatActor): boolean {
  return declarationsForActor(actor).some((t) => t.name === toolName);
}

function asRecord(args: unknown): Record<string, unknown> {
  if (args && typeof args === 'object' && !Array.isArray(args)) {
    return args as Record<string, unknown>;
  }
  return {};
}

function sanitizeAdminOrder(order: {
  id: string;
  orderNumber: string;
  accessToken?: string;
  guestEmail: string | null;
  userId: string | null;
  status: string;
  subtotalCents: number;
  totalCents: number;
  hasEstimatedPrices: boolean;
  items: unknown;
  payment: unknown;
  createdAt: string;
}) {
  const safe = stripAccessToken(order);
  return {
    ...safe,
    guestEmail: redactEmail(order.guestEmail),
  };
}

export async function executeChatTool(
  name: string,
  rawArgs: unknown,
  actor: ChatActor,
): Promise<unknown> {
  if (!isToolAllowedForActor(name, actor)) {
    throw new ForbiddenError(`Tool not allowed for role ${actor.role}: ${name}`);
  }

  const args = asRecord(rawArgs);

  switch (name) {
    case 'search_products': {
      const q = String(args.q ?? '');
      const pageSize = Math.min(Number(args.pageSize) || 8, 20);
      const result = await productService.listPublished({ q, pageSize, page: 1 });
      return {
        total: result.total,
        items: result.items.map((p) => ({
          name: p.name,
          nameEn: p.nameEn,
          slug: p.slug,
          priceCents: p.priceCents,
          priceEur: (p.priceCents / 100).toFixed(2),
          saleMode: p.saleMode,
          unitLabel: p.unitLabel,
          sellableQty: p.sellableQty,
          category: p.category?.name ?? null,
        })),
      };
    }
    case 'get_product': {
      const slug = String(args.slug ?? '');
      const p = await productService.getBySlug(slug, { publishedOnly: true });
      return {
        name: p.name,
        nameEn: p.nameEn,
        slug: p.slug,
        description: p.description,
        priceCents: p.priceCents,
        priceEur: (p.priceCents / 100).toFixed(2),
        saleMode: p.saleMode,
        unitLabel: p.unitLabel,
        sellableQty: p.sellableQty,
        category: p.category?.name ?? null,
      };
    }
    case 'get_delivery_info': {
      const doc = await prisma.documentChunk.findUnique({
        where: {
          sourceType_sourceId: {
            sourceType: DocumentChunkSource.DOC,
            sourceId: 'delivery-sla',
          },
        },
      });
      return {
        title: doc?.title ?? 'Delivery SLA',
        content:
          doc?.content ??
          'Demo delivery: city center, morning or afternoon. Same-day possible if ordered before 12:00.',
      };
    }
    case 'list_my_orders': {
      if (!actor.userId) {
        throw new ForbiddenError('Customer user id required');
      }
      const listed = await customerOrderService.listMine(
        actor.userId,
        Number(args.page) || 1,
        Number(args.pageSize) || 10,
      );
      return {
        ...listed,
        items: listed.items.map((o) => ({
          ...o,
          guestEmail: redactEmail(o.guestEmail),
        })),
      };
    }
    case 'get_my_order': {
      if (!actor.userId) {
        throw new ForbiddenError('Customer user id required');
      }
      const order = await customerOrderService.getMineByOrderNumber(
        actor.userId,
        String(args.orderNumber ?? ''),
      );
      return { ...order, guestEmail: redactEmail(order.guestEmail) };
    }
    case 'admin_list_orders': {
      const listed = await orderFulfillmentService.list({
        status: args.status ? String(args.status) : undefined,
        page: Number(args.page) || 1,
        pageSize: Math.min(Number(args.pageSize) || 10, 20),
      });
      return {
        ...listed,
        items: listed.items.map((o) => sanitizeAdminOrder(o)),
      };
    }
    case 'admin_get_order': {
      const order = await orderFulfillmentService.getById(String(args.id ?? ''));
      return sanitizeAdminOrder(order);
    }
    default:
      throw new ForbiddenError(`Unknown or disallowed tool: ${name}`);
  }
}
