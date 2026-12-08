import { prisma, type Cart, type CartItem, type Prisma, type Product } from '@e-fruit/db';

export type CartItemWithProduct = CartItem & {
  product: Pick<
    Product,
    | 'id'
    | 'sku'
    | 'name'
    | 'nameEn'
    | 'slug'
    | 'imageUrl'
    | 'saleMode'
    | 'unitLabel'
    | 'priceCents'
    | 'minQty'
    | 'stepQty'
    | 'maxQty'
    | 'status'
  >;
};

export type CartWithItems = Cart & {
  items: CartItemWithProduct[];
};

const cartInclude = {
  items: {
    include: {
      product: {
        select: {
          id: true,
          sku: true,
          name: true,
          nameEn: true,
          slug: true,
          imageUrl: true,
          saleMode: true,
          unitLabel: true,
          priceCents: true,
          minQty: true,
          stepQty: true,
          maxQty: true,
          status: true,
        },
      },
    },
    orderBy: { product: { name: 'asc' as const } },
  },
} satisfies Prisma.CartInclude;

export class CartRepository {
  async findById(id: string): Promise<CartWithItems | null> {
    return prisma.cart.findUnique({
      where: { id },
      include: cartInclude,
    });
  }

  async findByGuestKey(guestKey: string): Promise<CartWithItems | null> {
    return prisma.cart.findUnique({
      where: { guestKey },
      include: cartInclude,
    });
  }

  async findByUserId(userId: string): Promise<CartWithItems | null> {
    return prisma.cart.findFirst({
      where: { userId },
      include: cartInclude,
      orderBy: { updatedAt: 'desc' },
    });
  }

  async create(data: { userId?: string; guestKey?: string }): Promise<CartWithItems> {
    return prisma.cart.create({
      data: {
        ...(data.userId ? { userId: data.userId } : {}),
        ...(data.guestKey ? { guestKey: data.guestKey } : {}),
      },
      include: cartInclude,
    });
  }

  async upsertItem(
    cartId: string,
    productId: string,
    quantity: number,
    lineCents: number,
  ): Promise<CartItem> {
    return prisma.cartItem.upsert({
      where: {
        cartId_productId: { cartId, productId },
      },
      create: { cartId, productId, quantity, lineCents },
      update: { quantity, lineCents },
    });
  }

  async updateItemQuantity(
    cartId: string,
    productId: string,
    quantity: number,
    lineCents: number,
  ): Promise<CartItem> {
    return prisma.cartItem.update({
      where: {
        cartId_productId: { cartId, productId },
      },
      data: { quantity, lineCents },
    });
  }

  async deleteItem(cartId: string, productId: string): Promise<void> {
    await prisma.cartItem.delete({
      where: {
        cartId_productId: { cartId, productId },
      },
    });
  }

  async findItem(cartId: string, productId: string): Promise<CartItem | null> {
    return prisma.cartItem.findUnique({
      where: {
        cartId_productId: { cartId, productId },
      },
    });
  }

  async clearItems(
    cartId: string,
    client: Prisma.TransactionClient | typeof prisma = prisma,
  ): Promise<void> {
    await client.cartItem.deleteMany({ where: { cartId } });
  }

  async touch(
    cartId: string,
    client: Prisma.TransactionClient | typeof prisma = prisma,
  ): Promise<void> {
    await client.cart.update({
      where: { id: cartId },
      data: { updatedAt: new Date() },
    });
  }
}

export const cartRepository = new CartRepository();
