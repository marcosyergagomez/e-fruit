import {
  prisma,
  type Order,
  type OrderItem,
  type Payment,
  type Product,
} from '@e-fruit/db';

export type OrderWithDetails = Order & {
  items: OrderItem[];
  payment: Payment | null;
};

export type CreateOrderItemInput = {
  productId: string;
  productName: string;
  saleMode: Product['saleMode'];
  unitLabel: string;
  quantity: number;
  unitPriceCents: number;
  lineCents: number;
};

export type CreateOrderInput = {
  orderNumber: string;
  userId?: string | null;
  guestEmail?: string | null;
  status: Order['status'];
  subtotalCents: number;
  totalCents: number;
  items: CreateOrderItemInput[];
  payment: {
    provider: Payment['provider'];
    status: Payment['status'];
    amountCents: number;
  };
};

export class OrderRepository {
  async createWithPayment(input: CreateOrderInput): Promise<OrderWithDetails> {
    return prisma.order.create({
      data: {
        orderNumber: input.orderNumber,
        userId: input.userId ?? null,
        guestEmail: input.guestEmail ?? null,
        status: input.status,
        subtotalCents: input.subtotalCents,
        totalCents: input.totalCents,
        items: {
          create: input.items.map((item) => ({
            productId: item.productId,
            productName: item.productName,
            saleMode: item.saleMode,
            unitLabel: item.unitLabel,
            quantity: item.quantity,
            unitPriceCents: item.unitPriceCents,
            lineCents: item.lineCents,
          })),
        },
        payment: {
          create: {
            provider: input.payment.provider,
            status: input.payment.status,
            amountCents: input.payment.amountCents,
          },
        },
      },
      include: {
        items: true,
        payment: true,
      },
    });
  }

  async findByOrderNumber(orderNumber: string): Promise<OrderWithDetails | null> {
    return prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: true,
        payment: true,
      },
    });
  }
}

export const orderRepository = new OrderRepository();
