import { createHash } from 'node:crypto';
import { PrismaClient, ProductStatus, SaleMode, UserRole } from '@prisma/client';

const prisma = new PrismaClient();

function demoPasswordHash(password: string): string {
  // Demo-only hash placeholder; replace with bcrypt/argon2 in auth implementation.
  return createHash('sha256').update(`e-fruit-demo:${password}`).digest('hex');
}

function daysFromNow(days: number): Date {
  const d = new Date();
  d.setUTCHours(12, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

type SeedProduct = {
  sku: string;
  name: string;
  slug: string;
  description: string;
  categorySlug: string;
  saleMode: SaleMode;
  unitLabel: string;
  priceCents: number;
  minQty: number;
  stepQty: number;
  maxQty: number | null;
  lots: Array<{ quantity: number; expiresInDays: number | null }>;
};

const categories = [
  { name: 'Frutas', slug: 'frutas' },
  { name: 'Verduras', slug: 'verduras' },
  { name: 'Cítricos', slug: 'citricos' },
  { name: 'Exóticos', slug: 'exoticos' },
] as const;

const products: SeedProduct[] = [
  {
    sku: 'FRUT-MANZ-01',
    name: 'Manzana Fuji',
    slug: 'manzana-fuji',
    description: 'Manzana crujiente, venta por unidad.',
    categorySlug: 'frutas',
    saleMode: SaleMode.UNIT,
    unitLabel: 'ud',
    priceCents: 45,
    minQty: 1,
    stepQty: 1,
    maxQty: 20,
    lots: [
      { quantity: 40, expiresInDays: 5 },
      { quantity: 80, expiresInDays: 12 },
    ],
  },
  {
    sku: 'FRUT-PERA-01',
    name: 'Pera Conference',
    slug: 'pera-conference',
    description: 'Pera jugosa, ideal para postre.',
    categorySlug: 'frutas',
    saleMode: SaleMode.UNIT,
    unitLabel: 'ud',
    priceCents: 55,
    minQty: 1,
    stepQty: 1,
    maxQty: 24,
    lots: [{ quantity: 90, expiresInDays: 8 }],
  },
  {
    sku: 'FRUT-PLAT-01',
    name: 'Plátano de Canarias',
    slug: 'platano-canarias',
    description: 'Plátano maduro, por pieza.',
    categorySlug: 'frutas',
    saleMode: SaleMode.UNIT,
    unitLabel: 'ud',
    priceCents: 35,
    minQty: 1,
    stepQty: 1,
    maxQty: 30,
    lots: [
      { quantity: 50, expiresInDays: 3 },
      { quantity: 70, expiresInDays: 6 },
    ],
  },
  {
    sku: 'FRUT-UVA-01',
    name: 'Uva blanca',
    slug: 'uva-blanca',
    description: 'Uva de mesa, precio por kilogramo (estimado).',
    categorySlug: 'frutas',
    saleMode: SaleMode.WEIGHT,
    unitLabel: 'kg',
    priceCents: 320,
    minQty: 0.25,
    stepQty: 0.25,
    maxQty: 5,
    lots: [
      { quantity: 15, expiresInDays: 4 },
      { quantity: 25, expiresInDays: 9 },
    ],
  },
  {
    sku: 'FRUT-FRES-01',
    name: 'Fresas',
    slug: 'fresas',
    description: 'Bandeja de fresas de temporada.',
    categorySlug: 'frutas',
    saleMode: SaleMode.UNIT,
    unitLabel: 'bandeja',
    priceCents: 280,
    minQty: 1,
    stepQty: 1,
    maxQty: 10,
    lots: [{ quantity: 36, expiresInDays: 2 }],
  },
  {
    sku: 'CITR-NARA-01',
    name: 'Naranja de mesa',
    slug: 'naranja-mesa',
    description: 'Naranja dulce a peso.',
    categorySlug: 'citricos',
    saleMode: SaleMode.WEIGHT,
    unitLabel: 'kg',
    priceCents: 190,
    minQty: 0.5,
    stepQty: 0.5,
    maxQty: 10,
    lots: [
      { quantity: 30, expiresInDays: 7 },
      { quantity: 40, expiresInDays: 14 },
    ],
  },
  {
    sku: 'CITR-LIMON-01',
    name: 'Limón',
    slug: 'limon',
    description: 'Limón fresco por unidad.',
    categorySlug: 'citricos',
    saleMode: SaleMode.UNIT,
    unitLabel: 'ud',
    priceCents: 30,
    minQty: 1,
    stepQty: 1,
    maxQty: 40,
    lots: [{ quantity: 100, expiresInDays: 10 }],
  },
  {
    sku: 'VERD-TOM-01',
    name: 'Tomate raf',
    slug: 'tomate-raf',
    description: 'Tomate raf a peso (estimado).',
    categorySlug: 'verduras',
    saleMode: SaleMode.WEIGHT,
    unitLabel: 'kg',
    priceCents: 450,
    minQty: 0.25,
    stepQty: 0.25,
    maxQty: 4,
    lots: [
      { quantity: 12, expiresInDays: 3 },
      { quantity: 18, expiresInDays: 6 },
    ],
  },
  {
    sku: 'VERD-LECH-01',
    name: 'Lechuga romana',
    slug: 'lechuga-romana',
    description: 'Pieza de lechuga romana.',
    categorySlug: 'verduras',
    saleMode: SaleMode.UNIT,
    unitLabel: 'ud',
    priceCents: 120,
    minQty: 1,
    stepQty: 1,
    maxQty: 8,
    lots: [{ quantity: 28, expiresInDays: 4 }],
  },
  {
    sku: 'VERD-ZANA-01',
    name: 'Zanahoria',
    slug: 'zanahoria',
    description: 'Zanahoria a granel por kg.',
    categorySlug: 'verduras',
    saleMode: SaleMode.WEIGHT,
    unitLabel: 'kg',
    priceCents: 140,
    minQty: 0.5,
    stepQty: 0.5,
    maxQty: 8,
    lots: [{ quantity: 50, expiresInDays: 11 }],
  },
  {
    sku: 'EXOT-AGUA-01',
    name: 'Aguacate Hass',
    slug: 'aguacate-hass',
    description: 'Aguacate Hass a peso.',
    categorySlug: 'exoticos',
    saleMode: SaleMode.WEIGHT,
    unitLabel: 'kg',
    priceCents: 690,
    minQty: 0.25,
    stepQty: 0.25,
    maxQty: 3,
    lots: [
      { quantity: 8, expiresInDays: 5 },
      { quantity: 10, expiresInDays: 8 },
    ],
  },
  {
    sku: 'EXOT-MANG-01',
    name: 'Mango',
    slug: 'mango',
    description: 'Mango maduro por pieza.',
    categorySlug: 'exoticos',
    saleMode: SaleMode.UNIT,
    unitLabel: 'ud',
    priceCents: 220,
    minQty: 1,
    stepQty: 1,
    maxQty: 12,
    lots: [{ quantity: 24, expiresInDays: 5 }],
  },
];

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

  const categoryIds = new Map<string, string>();
  for (const cat of categories) {
    const row = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name },
      create: { name: cat.name, slug: cat.slug },
    });
    categoryIds.set(cat.slug, row.id);
  }

  const seededSkus: string[] = [];

  for (const product of products) {
    const categoryId = categoryIds.get(product.categorySlug);
    if (!categoryId) {
      throw new Error(`Missing category for ${product.sku}`);
    }

    const row = await prisma.product.upsert({
      where: { sku: product.sku },
      update: {
        name: product.name,
        slug: product.slug,
        description: product.description,
        categoryId,
        saleMode: product.saleMode,
        unitLabel: product.unitLabel,
        priceCents: product.priceCents,
        minQty: product.minQty,
        stepQty: product.stepQty,
        maxQty: product.maxQty,
        status: ProductStatus.PUBLISHED,
      },
      create: {
        sku: product.sku,
        name: product.name,
        slug: product.slug,
        description: product.description,
        categoryId,
        saleMode: product.saleMode,
        unitLabel: product.unitLabel,
        priceCents: product.priceCents,
        minQty: product.minQty,
        stepQty: product.stepQty,
        maxQty: product.maxQty,
        status: ProductStatus.PUBLISHED,
      },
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
    categories: categories.map((c) => c.slug),
    products: seededSkus,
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
