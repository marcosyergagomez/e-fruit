import { createHash } from 'node:crypto';
import { PrismaClient, ProductStatus, UserRole } from '@prisma/client';
import { categoryNameEn, productI18n } from './seed-i18n.js';
import { seedCategories, seedProducts } from './seed-products.js';

const prisma = new PrismaClient();

function demoPasswordHash(password: string): string {
  return createHash('sha256').update(`e-fruit-demo:${password}`).digest('hex');
}

function daysFromNow(days: number): Date {
  const d = new Date();
  d.setUTCHours(12, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

async function main() {
  const admin = await prisma.user.upsert({
    where: { email: 'admin@e-fruit.demo' },
    update: {},
    create: {
      email: 'admin@e-fruit.demo',
      name: 'Admin Demo',
      role: UserRole.ADMIN,
      passwordHash: demoPasswordHash('admin123'),
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: 'cliente@e-fruit.demo' },
    update: {},
    create: {
      email: 'cliente@e-fruit.demo',
      name: 'Cliente Demo',
      role: UserRole.CUSTOMER,
      passwordHash: demoPasswordHash('cliente123'),
    },
  });

  const categoryIds = new Map();
  for (const cat of seedCategories) {
    const nameEn = categoryNameEn[cat.slug] ?? null;
    const row = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, nameEn },
      create: { name: cat.name, nameEn, slug: cat.slug },
    });
    categoryIds.set(cat.slug, row.id);
  }

  const seededSkus = [];

  for (const product of seedProducts) {
    const categoryId = categoryIds.get(product.categorySlug);
    if (!categoryId) {
      throw new Error(`Missing category for ${product.sku}`);
    }

    const i18n = productI18n[product.sku];
    if (!i18n) {
      throw new Error(`Missing English copy for ${product.sku}`);
    }

    const data = {
      name: product.name,
      nameEn: i18n.nameEn,
      slug: product.slug,
      description: product.description,
      descriptionEn: i18n.descriptionEn,
      imageUrl: product.imageUrl,
      categoryId,
      saleMode: product.saleMode,
      unitLabel: product.unitLabel,
      priceCents: product.priceCents,
      minQty: product.minQty,
      stepQty: product.stepQty,
      maxQty: product.maxQty,
      status: ProductStatus.PUBLISHED,
    };

    const row = await prisma.product.upsert({
      where: { sku: product.sku },
      update: data,
      create: { sku: product.sku, ...data },
    });

    await prisma.inventoryLot.deleteMany({ where: { productId: row.id } });
    await prisma.inventoryLot.createMany({
      data: product.lots.map((lot) => ({
        productId: row.id,
        quantity: lot.quantity,
        reservedQuantity: 0,
        expiresAt: lot.expiresInDays === null ? null : daysFromNow(lot.expiresInDays),
      })),
    });

    seededSkus.push(row.sku);
  }

  console.log('Seed OK', {
    admin: admin.email,
    customer: customer.email,
    categories: seedCategories.map((c) => c.slug),
    productCount: seededSkus.length,
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
