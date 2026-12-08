/**
 * Simulated checkout: Order + Payment(SIMULATED→SUCCEEDED), stock FIFO in one transaction.
 * Callers: routes/checkout.ts, routes/orders.ts.
 * User request: "Corrige todo para mejorarlo"
 */
import { randomBytes } from 'node:crypto';
import {
  OrderStatus,
  PaymentProvider,
  PaymentStatus,
  ProductStatus,
  SaleMode,
  checkoutBodySchema,
} from '@e-fruit/shared';
import { prisma } from '@e-fruit/db';
import { ConflictError, NotFoundError, ValidationError } from '../domain/errors.js';
import { orderRepository } from '../repositories/order-repository.js';
import { cartRepository } from '../repositories/cart-repository.js';
import { cartService, type CartOwner } from './cart-service.js';
import { calculateLinePrice } from './pricing-service.js';
import { inventoryService, type FifoAllocation } from './inventory-service.js';
import { isValidCartQuantity } from './cart-quantity.js';
import { mockEmailService } from './mock-email-service.js';

export type OrderItemDto = {
  id: string;
  productId: string;
  productName: string;
  saleMode: string;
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

function generateOrderNumber(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = randomBytes(4).toString('hex').toUpperCase();
  return `EF-${stamp}-${rand}`;
}

function generateAccessToken(): string {
  return `atk_${randomBytes(24).toString('base64url')}`;
}

/** Pure guard: empty cart must not create an order. */
export function assertCartHasItems(itemCount: number): void {
  if (itemCount <= 0) {
    throw new ConflictError('Cart is empty');
  }
}

function toOrderDto(
  order: Awaited<ReturnType<typeof orderRepository.createWithPayment>>,
): OrderDto {
  const items = order.items.map((item) => {
    const fulfilledQuantity = item.fulfilledQuantity ?? null;
    const billed =
      fulfilledQuantity != null ? fulfilledQuantity : item.quantity;
    return {
      id: item.id,
      productId: item.productId,
      productName: item.productName,
      saleMode: item.saleMode,
      unitLabel: item.unitLabel,
      quantity: item.quantity,
      fulfilledQuantity,
      billedQuantity: billed,
      unitPriceCents: item.unitPriceCents,
      lineCents: item.lineCents,
      isEstimate: item.saleMode === 'WEIGHT' && fulfilledQuantity == null,
    };
  });

  return {
    id: order.id,
    orderNumber: order.orderNumber,
    accessToken: order.accessToken,
    guestEmail: order.guestEmail,
    status: order.status,
    subtotalCents: order.subtotalCents,
    totalCents: order.totalCents,
    hasEstimatedPrices: items.some((i) => i.isEstimate),
    items,
    payment: order.payment
      ? {
          provider: order.payment.provider,
          status: order.payment.status,
          amountCents: order.payment.amountCents,
        }
      : null,
    createdAt: order.createdAt.toISOString(),
  };
}

export class CheckoutService {
  async checkout(
    owner: CartOwner,
    rawBody: unknown,
    idempotencyKeyFromHeader?: string | null,
  ): Promise<OrderDto> {
    const parsed = checkoutBodySchema.safeParse(rawBody ?? {});
    if (!parsed.success) {
      throw new ValidationError('Invalid checkout body', parsed.error.flatten());
    }

    const idempotencyKey =
      idempotencyKeyFromHeader?.trim() || parsed.data.idempotencyKey?.trim() || null;

    if (idempotencyKey) {
      const existing = await orderRepository.findByIdempotencyKey(idempotencyKey);
      if (existing) {
        const sameGuest =
          !owner.userId &&
          parsed.data.guestEmail &&
          existing.guestEmail?.toLowerCase() === parsed.data.guestEmail.toLowerCase();
        const sameUser = Boolean(owner.userId && existing.userId === owner.userId);
        if (!sameGuest && !sameUser) {
          throw new ConflictError('Idempotency key already used');
        }
        return toOrderDto(existing);
      }
    }

    const cart = await cartService.getCartEntity(owner);
    assertCartHasItems(cart.items.length);

    if (!owner.userId) {
      if (!parsed.data.guestEmail) {
        throw new ValidationError('guestEmail is required for guest checkout');
      }
    }

    for (const item of cart.items) {
      if (item.product.status !== ProductStatus.PUBLISHED) {
        throw new ValidationError('Cart contains unpublished product', {
          productId: item.productId,
        });
      }

      if (item.product.saleMode === SaleMode.UNIT && !Number.isInteger(item.quantity)) {
        throw new ValidationError('UNIT quantities must be whole numbers', {
          productId: item.productId,
          quantity: item.quantity,
        });
      }

      if (
        !isValidCartQuantity(item.quantity, {
          minQty: item.product.minQty,
          stepQty: item.product.stepQty,
          maxQty: item.product.maxQty,
        })
      ) {
        throw new ValidationError('Quantity outside min/step/max rules', {
          productId: item.productId,
          quantity: item.quantity,
        });
      }
    }

    const lineItems = cart.items.map((item) => {
      const priced = calculateLinePrice(
        { saleMode: item.product.saleMode, priceCents: item.product.priceCents },
        item.quantity,
      );
      return {
        productId: item.productId,
        productName: item.product.name,
        saleMode: item.product.saleMode,
        unitLabel: item.product.unitLabel,
        quantity: item.quantity,
        unitPriceCents: item.product.priceCents,
        lineCents: priced.lineCents,
      };
    });

    const subtotalCents = lineItems.reduce((sum, i) => sum + i.lineCents, 0);

    try {
      const order = await prisma.$transaction(async (tx) => {
        const allAllocations: FifoAllocation[] = [];
        const sortedLines = [...lineItems].sort((a, b) => a.productId.localeCompare(b.productId));
        for (const item of sortedLines) {
          const allocations = await inventoryService.reserve(item.productId, item.quantity, tx);
          allAllocations.push(...allocations);
        }
        allAllocations.sort((a, b) => a.lotId.localeCompare(b.lotId));
        await inventoryService.confirm(allAllocations, tx);

        const created = await orderRepository.createWithPayment(
          {
            orderNumber: generateOrderNumber(),
            accessToken: generateAccessToken(),
            idempotencyKey,
            userId: owner.userId ?? null,
            guestEmail: parsed.data.guestEmail ?? null,
            status: OrderStatus.PAID,
            subtotalCents,
            totalCents: subtotalCents,
            items: lineItems,
            payment: {
              provider: PaymentProvider.SIMULATED,
              status: PaymentStatus.SUCCEEDED,
              amountCents: subtotalCents,
            },
          },
          tx,
        );

        await cartRepository.clearItems(cart.id, tx);
        await cartRepository.touch(cart.id, tx);

        return created;
      });

      await this.sendConfirmationEmail(order);
      return toOrderDto(order);
    } catch (err) {
      if (
        idempotencyKey &&
        err &&
        typeof err === 'object' &&
        'code' in err &&
        (err as { code?: string }).code === 'P2002'
      ) {
        const existing = await orderRepository.findByIdempotencyKey(idempotencyKey);
        if (existing) return toOrderDto(existing);
      }
      throw err;
    }
  }

  async getByOrderNumber(orderNumber: string, accessToken?: string | null): Promise<OrderDto> {
    const order = await orderRepository.findByOrderNumber(orderNumber);
    if (!order) {
      throw new NotFoundError(`Order not found: ${orderNumber}`);
    }
    if (!accessToken || accessToken !== order.accessToken) {
      // Same status as missing order to avoid enumeration.
      throw new NotFoundError(`Order not found: ${orderNumber}`);
    }
    return toOrderDto(order);
  }

  /** Best-effort mock mail after commit — never fails checkout. */
  private async sendConfirmationEmail(order: {
    orderNumber: string;
    accessToken: string;
    totalCents: number;
    guestEmail: string | null;
    userId: string | null;
  }): Promise<void> {
    try {
      let to = order.guestEmail?.trim() || null;
      if (!to && order.userId) {
        const user = await prisma.user.findUnique({
          where: { id: order.userId },
          select: { email: true },
        });
        to = user?.email ?? null;
      }
      if (!to) return;

      mockEmailService.sendOrderConfirmation({
        to,
        orderNumber: order.orderNumber,
        accessToken: order.accessToken,
        totalCents: order.totalCents,
      });
    } catch (err) {
      console.warn('[mock-email] failed to queue confirmation', err);
    }
  }
}

export const checkoutService = new CheckoutService();
