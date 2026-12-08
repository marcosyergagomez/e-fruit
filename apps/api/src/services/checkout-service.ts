/**
 * Simulated checkout: Order + Payment(SIMULATED→SUCCEEDED), stock FIFO reserve+confirm.
 * Callers: routes/checkout.ts, routes/orders.ts.
 * Schemas: checkoutBodySchema; money in cents; no real payment gateway.
 */
import {
  OrderStatus,
  PaymentProvider,
  PaymentStatus,
  ProductStatus,
  checkoutBodySchema,
} from '@e-fruit/shared';
import { ConflictError, NotFoundError, ValidationError } from '../domain/errors.js';
import { orderRepository } from '../repositories/order-repository.js';
import { cartService, type CartOwner } from './cart-service.js';
import { calculateLinePrice } from './pricing-service.js';
import { inventoryService, type FifoAllocation } from './inventory-service.js';

export type OrderItemDto = {
  productId: string;
  productName: string;
  saleMode: string;
  unitLabel: string;
  quantity: number;
  unitPriceCents: number;
  lineCents: number;
  isEstimate: boolean;
};

export type OrderDto = {
  id: string;
  orderNumber: string;
  guestEmail: string | null;
  status: string;
  subtotalCents: number;
  totalCents: number;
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
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `EF-${stamp}-${rand}`;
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
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    guestEmail: order.guestEmail,
    status: order.status,
    subtotalCents: order.subtotalCents,
    totalCents: order.totalCents,
    items: order.items.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      saleMode: item.saleMode,
      unitLabel: item.unitLabel,
      quantity: item.quantity,
      unitPriceCents: item.unitPriceCents,
      lineCents: item.lineCents,
      isEstimate: item.saleMode === 'WEIGHT',
    })),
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
  async checkout(owner: CartOwner, rawBody: unknown): Promise<OrderDto> {
    const parsed = checkoutBodySchema.safeParse(rawBody ?? {});
    if (!parsed.success) {
      throw new ValidationError('Invalid checkout body', parsed.error.flatten());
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

    // Reserve then confirm FIFO per line; roll back reservations on failure.
    const allAllocations: FifoAllocation[] = [];
    try {
      for (const item of lineItems) {
        const allocations = await inventoryService.reserve(item.productId, item.quantity);
        allAllocations.push(...allocations);
      }
      await inventoryService.confirm(allAllocations);
    } catch (err) {
      if (allAllocations.length > 0) {
        try {
          await inventoryService.release(allAllocations);
        } catch {
          // best-effort release after reserve failure mid-loop
        }
      }
      throw err;
    }

    const order = await orderRepository.createWithPayment({
      orderNumber: generateOrderNumber(),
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
    });

    await cartService.clear(cart.id);

    return toOrderDto(order);
  }

  async getByOrderNumber(orderNumber: string): Promise<OrderDto> {
    const order = await orderRepository.findByOrderNumber(orderNumber);
    if (!order) {
      throw new NotFoundError(`Order not found: ${orderNumber}`);
    }
    return toOrderDto(order);
  }
}

export const checkoutService = new CheckoutService();
