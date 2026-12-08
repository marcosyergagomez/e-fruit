/**
 * Admin order lifecycle: status transitions, weight adjust, cancel restock.
 * Callers: routes/admin/orders.ts. API: GET/PATCH /admin/orders, POST weight-adjust.
 * Schemas: orderListQuerySchema, orderStatusUpdateSchema, weightAdjustSchema.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
import {
  OrderStatus,
  PaymentStatus,
  SaleMode,
  orderListQuerySchema,
  orderStatusUpdateSchema,
  weightAdjustSchema,
} from '@e-fruit/shared';
import { prisma } from '@e-fruit/db';
import { ConflictError, NotFoundError, ValidationError } from '../domain/errors.js';
import { orderRepository } from '../repositories/order-repository.js';
import { calculateLinePrice } from './pricing-service.js';
import { inventoryService } from './inventory-service.js';
import {
  billedQuantity,
  canTransitionOrderStatus,
  isWeightStillEstimated,
} from './order-transitions.js';

export type FulfillmentOrderItemDto = {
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

export type FulfillmentOrderDto = {
  id: string;
  orderNumber: string;
  accessToken: string;
  guestEmail: string | null;
  userId: string | null;
  status: string;
  subtotalCents: number;
  totalCents: number;
  hasEstimatedPrices: boolean;
  items: FulfillmentOrderItemDto[];
  payment: {
    provider: string;
    status: string;
    amountCents: number;
  } | null;
  createdAt: string;
};

type OrderRecord = NonNullable<Awaited<ReturnType<typeof orderRepository.findById>>>;

function toDto(order: OrderRecord): FulfillmentOrderDto {
  const items = order.items.map((item) => ({
    id: item.id,
    productId: item.productId,
    productName: item.productName,
    saleMode: item.saleMode,
    unitLabel: item.unitLabel,
    quantity: item.quantity,
    fulfilledQuantity: item.fulfilledQuantity,
    billedQuantity: billedQuantity(item),
    unitPriceCents: item.unitPriceCents,
    lineCents: item.lineCents,
    isEstimate: isWeightStillEstimated(item),
  }));

  return {
    id: order.id,
    orderNumber: order.orderNumber,
    accessToken: order.accessToken,
    guestEmail: order.guestEmail,
    userId: order.userId,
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

export class OrderFulfillmentService {
  async list(rawQuery: unknown) {
    const query = orderListQuerySchema.parse(rawQuery ?? {});
    const skip = (query.page - 1) * query.pageSize;
    const { items, total } = await orderRepository.findMany({
      status: query.status,
      skip,
      take: query.pageSize,
    });
    return {
      items: items.map(toDto),
      total,
      page: query.page,
      pageSize: query.pageSize,
    };
  }

  async getById(id: string): Promise<FulfillmentOrderDto> {
    const order = await orderRepository.findById(id);
    if (!order) throw new NotFoundError(`Order not found: ${id}`);
    return toDto(order);
  }

  async updateStatus(id: string, raw: unknown): Promise<FulfillmentOrderDto> {
    const parsed = orderStatusUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      throw new ValidationError('Invalid status update', parsed.error.flatten());
    }

    const order = await orderRepository.findById(id);
    if (!order) throw new NotFoundError(`Order not found: ${id}`);

    const next = parsed.data.status;
    if (!canTransitionOrderStatus(order.status, next)) {
      throw new ConflictError(`Cannot transition order from ${order.status} to ${next}`);
    }

    if (next === OrderStatus.CANCELLED) {
      await prisma.$transaction(async (tx) => {
        for (const item of order.items) {
          const qty = billedQuantity(item);
          await inventoryService.restock(item.productId, qty, tx);
        }
        await orderRepository.updateStatus(id, OrderStatus.CANCELLED, tx);
        if (order.payment) {
          await orderRepository.updatePaymentStatus(order.payment.id, PaymentStatus.FAILED, tx);
        }
      });
      return this.getById(id);
    }

    await orderRepository.updateStatus(id, next);
    return this.getById(id);
  }

  async adjustWeight(orderId: string, itemId: string, raw: unknown): Promise<FulfillmentOrderDto> {
    const parsed = weightAdjustSchema.safeParse(raw);
    if (!parsed.success) {
      throw new ValidationError('Invalid weight adjustment', parsed.error.flatten());
    }

    const order = await orderRepository.findById(orderId);
    if (!order) throw new NotFoundError(`Order not found: ${orderId}`);
    if (order.status !== OrderStatus.PAID && order.status !== OrderStatus.FULFILLING) {
      throw new ConflictError('Weight can only be adjusted while PAID or FULFILLING');
    }

    const item = order.items.find((row) => row.id === itemId);
    if (!item) throw new NotFoundError(`Order item not found: ${itemId}`);
    if (item.saleMode !== SaleMode.WEIGHT) {
      throw new ValidationError('Only WEIGHT lines can be weight-adjusted', { itemId });
    }

    const previousBilled = billedQuantity(item);
    const nextQty = parsed.data.fulfilledQuantity;
    const delta = nextQty - previousBilled;
    const priced = calculateLinePrice(
      { saleMode: SaleMode.WEIGHT, priceCents: item.unitPriceCents },
      nextQty,
    );

    await prisma.$transaction(async (tx) => {
      if (delta > 1e-9) {
        const allocations = await inventoryService.reserve(item.productId, delta, tx);
        await inventoryService.confirm(allocations, tx);
      } else if (delta < -1e-9) {
        await inventoryService.restock(item.productId, -delta, tx);
      }

      await orderRepository.updateItemFulfillment(
        item.id,
        { fulfilledQuantity: nextQty, lineCents: priced.lineCents },
        tx,
      );

      const refreshedItems = order.items.map((row) =>
        row.id === item.id
          ? { ...row, fulfilledQuantity: nextQty, lineCents: priced.lineCents }
          : row,
      );
      const subtotalCents = refreshedItems.reduce((sum, row) => sum + row.lineCents, 0);
      await orderRepository.updateTotals(order.id, subtotalCents, subtotalCents, tx);
      if (order.payment) {
        await orderRepository.updatePaymentAmount(order.payment.id, subtotalCents, tx);
      }
    });

    return this.getById(orderId);
  }
}

export const orderFulfillmentService = new OrderFulfillmentService();
