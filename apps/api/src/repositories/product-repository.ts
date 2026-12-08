import { prisma, type Prisma, type Product, type ProductStatus } from '@e-fruit/db';

export type ProductWithLots = Product & {
  lots: Array<{
    id: string;
    quantity: number;
    reservedQuantity: number;
    expiresAt: Date | null;
  }>;
  category: { id: string; name: string; nameEn: string | null; slug: string } | null;
};

export type ProductListFilters = {
  status?: ProductStatus;
  categoryId?: string;
  saleMode?: Product['saleMode'];
  q?: string;
  orderBy?: Prisma.ProductOrderByWithRelationInput | Prisma.ProductOrderByWithRelationInput[];
  skip: number;
  take: number;
};

export class ProductRepository {
  async findMany(filters: ProductListFilters): Promise<{ items: ProductWithLots[]; total: number }> {
    const where: Prisma.ProductWhereInput = {};

    if (filters.status) {
      where.status = filters.status;
    }
    if (filters.categoryId) {
      where.categoryId = filters.categoryId;
    }
    if (filters.saleMode) {
      where.saleMode = filters.saleMode;
    }
    if (filters.q) {
      where.OR = [
        { name: { contains: filters.q, mode: 'insensitive' } },
        { nameEn: { contains: filters.q, mode: 'insensitive' } },
        { sku: { contains: filters.q, mode: 'insensitive' } },
        { slug: { contains: filters.q, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, nameEn: true, slug: true } },
          lots: {
            select: {
              id: true,
              quantity: true,
              reservedQuantity: true,
              expiresAt: true,
            },
          },
        },
        orderBy: filters.orderBy ?? { name: 'asc' },
        skip: filters.skip,
        take: filters.take,
      }),
      prisma.product.count({ where }),
    ]);

    return { items, total };
  }

  async findBySlug(slug: string): Promise<ProductWithLots | null> {
    return prisma.product.findUnique({
      where: { slug },
      include: {
        category: { select: { id: true, name: true, nameEn: true, slug: true } },
        lots: {
          select: {
            id: true,
            quantity: true,
            reservedQuantity: true,
            expiresAt: true,
          },
        },
      },
    });
  }

  async findById(id: string): Promise<ProductWithLots | null> {
    return prisma.product.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true, nameEn: true, slug: true } },
        lots: {
          select: {
            id: true,
            quantity: true,
            reservedQuantity: true,
            expiresAt: true,
          },
        },
      },
    });
  }

  async findBySku(sku: string): Promise<Product | null> {
    return prisma.product.findUnique({ where: { sku } });
  }

  async create(data: Prisma.ProductCreateInput): Promise<Product> {
    return prisma.product.create({ data });
  }

  async update(id: string, data: Prisma.ProductUpdateInput): Promise<Product> {
    return prisma.product.update({ where: { id }, data });
  }

  async upsertBySku(
    sku: string,
    create: Prisma.ProductCreateInput,
    update: Prisma.ProductUpdateInput,
  ): Promise<Product> {
    return prisma.product.upsert({
      where: { sku },
      create,
      update,
    });
  }
}

export const productRepository = new ProductRepository();
