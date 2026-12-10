/**
 * Read-only order access for authenticated CUSTOMER (own orders only).
 * Callers: chat tools, future /orders/me. Never returns another user's order.
 */
import { NotFoundError, UnauthorizedError } from '../domain/errors.js';
import { orderRepository, type OrderWithDetails } from '../repositories/order-repository.js';

export type CustomerOrderDto = {
  id: string;
  orderNumber: string;
  status: OrderWithDetails['status'];
  subtotalCents: number;
  totalCents: number;
  guestEmail: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    saleMode: OrderWithDetails['items'][number]['saleMode'];
    unitLabel: string;
    quantity: number;
    fulfilledQuantity: number | null;
    unitPriceCents: number;
    lineCents: number;
  }>;
  payment: {
    status: NonNullable<OrderWithDetails['payment']>['status'];
    amountCents: number;
  } | null;
};

function toDto(order: OrderWithDetails): CustomerOrderDto {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    subtotalCents: order.subtotalCents,
    totalCents: order.totalCents,
    guestEmail: order.guestEmail,
    createdAt: order.createdAt.toISOString(),
    items: order.items.map((item) => ({
      id: item.id,
      productName: item.productName,
      saleMode: item.saleMode,
      unitLabel: item.unitLabel,
      quantity: item.quantity,
      fulfilledQuantity: item.fulfilledQuantity,
      unitPriceCents: item.unitPriceCents,
      lineCents: item.lineCents,
    })),
    payment: order.payment
      ? { status: order.payment.status, amountCents: order.payment.amountCents }
      : null,
  };
}

export class CustomerOrderService {
  async listMine(userId: string, page = 1, pageSize = 10) {
    if (!userId) throw new UnauthorizedError('Sign in required');
    const take = Math.min(Math.max(pageSize, 1), 50);
    const skip = (Math.max(page, 1) - 1) * take;
    const { items, total } = await orderRepository.findManyByUserId(userId, { skip, take });
    return {
      items: items.map(toDto),
      total,
      page: Math.max(page, 1),
      pageSize: take,
    };
  }

  async getMineByOrderNumber(userId: string, orderNumber: string): Promise<CustomerOrderDto> {
    if (!userId) throw new UnauthorizedError('Sign in required');
    const order = await orderRepository.findByOrderNumberForUser(orderNumber, userId);
    if (!order) {
      throw new NotFoundError(`Order not found: ${orderNumber}`);
    }
    return toDto(order);
  }
}

export const customerOrderService = new CustomerOrderService();
