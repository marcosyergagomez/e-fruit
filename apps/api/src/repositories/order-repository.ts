import {
  prisma,
  type Order,
  type OrderItem,
  type Payment,
  type Prisma,
  type Product,
} from '@e-fruit/db';

type DbClient = Prisma.TransactionClient | typeof prisma;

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
  accessToken: string;
  idempotencyKey?: string | null;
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
  async createWithPayment(
    input: CreateOrderInput,
    client: DbClient = prisma,
  ): Promise<OrderWithDetails> {
    return client.order.create({
      data: {
        orderNumber: input.orderNumber,
        accessToken: input.accessToken,
        idempotencyKey: input.idempotencyKey ?? null,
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

  async findByIdempotencyKey(idempotencyKey: string): Promise<OrderWithDetails | null> {
    return prisma.order.findUnique({
      where: { idempotencyKey },
      include: {
        items: true,
        payment: true,
      },
    });
  }

  async findById(id: string): Promise<OrderWithDetails | null> {
    return prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
        payment: true,
      },
    });
  }

  async findManyByUserId(
    userId: string,
    filters: { skip: number; take: number },
  ): Promise<{ items: OrderWithDetails[]; total: number }> {
    const where: Prisma.OrderWhereInput = { userId };
    const [items, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: { items: true, payment: true },
        orderBy: { createdAt: 'desc' },
        skip: filters.skip,
        take: filters.take,
      }),
      prisma.order.count({ where }),
    ]);
    return { items, total };
  }

  async findByOrderNumberForUser(
    orderNumber: string,
    userId: string,
  ): Promise<OrderWithDetails | null> {
    return prisma.order.findFirst({
      where: { orderNumber, userId },
      include: { items: true, payment: true },
    });
  }

  async findMany(filters: {
    status?: Order['status'] | string;
    skip: number;
    take: number;
  }): Promise<{ items: OrderWithDetails[]; total: number }> {
    const where: Prisma.OrderWhereInput = {};
    if (filters.status) {
      where.status = filters.status as Order['status'];
    }

    const [items, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: { items: true, payment: true },
        orderBy: { createdAt: 'desc' },
        skip: filters.skip,
        take: filters.take,
      }),
      prisma.order.count({ where }),
    ]);

    return { items, total };
  }

  async updateStatus(
    id: string,
    status: Order['status'] | string,
    client: DbClient = prisma,
  ): Promise<void> {
    await client.order.update({
      where: { id },
      data: { status: status as Order['status'] },
    });
  }

  async updateTotals(
    id: string,
    subtotalCents: number,
    totalCents: number,
    client: DbClient = prisma,
  ): Promise<void> {
    await client.order.update({
      where: { id },
      data: { subtotalCents, totalCents },
    });
  }

  async updateItemFulfillment(
    itemId: string,
    data: { fulfilledQuantity: number; lineCents: number },
    client: DbClient = prisma,
  ): Promise<void> {
    await client.orderItem.update({
      where: { id: itemId },
      data: {
        fulfilledQuantity: data.fulfilledQuantity,
        lineCents: data.lineCents,
      },
    });
  }

  async updatePaymentStatus(
    paymentId: string,
    status: Payment['status'] | string,
    client: DbClient = prisma,
  ): Promise<void> {
    await client.payment.update({
      where: { id: paymentId },
      data: { status: status as Payment['status'] },
    });
  }

  async updatePaymentAmount(
    paymentId: string,
    amountCents: number,
    client: DbClient = prisma,
  ): Promise<void> {
    await client.payment.update({
      where: { id: paymentId },
      data: { amountCents },
    });
  }
}

export const orderRepository = new OrderRepository();

