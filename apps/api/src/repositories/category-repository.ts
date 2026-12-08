import { prisma, type Category, type Prisma } from '@e-fruit/db';

export class CategoryRepository {
  async findAll(): Promise<Category[]> {
    return prisma.category.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findBySlug(slug: string): Promise<Category | null> {
    return prisma.category.findUnique({ where: { slug } });
  }

  async findById(id: string): Promise<Category | null> {
    return prisma.category.findUnique({ where: { id } });
  }

  async upsertBySlug(
    slug: string,
    create: Prisma.CategoryCreateInput,
    update: Prisma.CategoryUpdateInput,
  ): Promise<Category> {
    return prisma.category.upsert({
      where: { slug },
      create,
      update,
    });
  }
}

export const categoryRepository = new CategoryRepository();
