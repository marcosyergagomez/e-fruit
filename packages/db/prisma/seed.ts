import { createHash } from 'node:crypto';
import { PrismaClient, ProductStatus, SaleMode, UserRole } from '@prisma/client';

const prisma = new PrismaClient();

function demoPasswordHash(password: string): string {
  // Demo-only hash placeholder; replace with bcrypt/argon2 in auth implementation.
  return createHash('sha256').update(`e-fruit-demo:${password}`).digest('hex');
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

  const fruit = await prisma.category.upsert({
    where: { slug: 'frutas' },
    update: { name: 'Frutas' },
    create: { name: 'Frutas', slug: 'frutas' },
  });

  const apples = await prisma.product.upsert({
    where: { sku: 'FRUT-MANZ-01' },
    update: {},
    create: {
      sku: 'FRUT-MANZ-01',
      name: 'Manzana Fuji',
      slug: 'manzana-fuji',
      description: 'Manzana crujiente, venta por unidad.',
      categoryId: fruit.id,
      saleMode: SaleMode.UNIT,
      unitLabel: 'ud',
      priceCents: 45,
      minQty: 1,
      stepQty: 1,
      maxQty: 20,
      status: ProductStatus.PUBLISHED,
    },
  });

  const grapes = await prisma.product.upsert({
    where: { sku: 'FRUT-UVA-01' },
    update: {},
    create: {
      sku: 'FRUT-UVA-01',
      name: 'Uva blanca',
      slug: 'uva-blanca',
      description: 'Uva de mesa, precio por kilogramo (estimado).',
      categoryId: fruit.id,
      saleMode: SaleMode.WEIGHT,
      unitLabel: 'kg',
      priceCents: 320,
      minQty: 0.25,
      stepQty: 0.25,
      maxQty: 5,
      status: ProductStatus.PUBLISHED,
    },
  });

  await prisma.inventoryLot.deleteMany({
    where: { productId: { in: [apples.id, grapes.id] } },
  });

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await prisma.inventoryLot.createMany({
    data: [
      {
        productId: apples.id,
        quantity: 120,
        reservedQuantity: 0,
        expiresAt,
      },
      {
        productId: grapes.id,
        quantity: 40,
        reservedQuantity: 0,
        expiresAt,
      },
    ],
  });

  console.log('Seed OK', {
    admin: admin.email,
    customer: customer.email,
    products: [apples.sku, grapes.sku],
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
