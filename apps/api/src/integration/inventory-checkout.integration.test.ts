/**
 * Integration: FIFO reserve + guest checkout against real Postgres.
 * Skips unless RUN_INTEGRATION=1 (local `pnpm test` stays unit-only).
 */
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { prisma } from '@e-fruit/db';
import { OrderStatus, ProductStatus, SaleMode } from '@e-fruit/shared';
import { issueGuestKey } from '../lib/guest-key.js';
import { cartService } from '../services/cart-service.js';
import { checkoutService } from '../services/checkout-service.js';
import {
  getSellableQty,
  inventoryService,
} from '../services/inventory-service.js';

const runIntegration = process.env.RUN_INTEGRATION === '1';
const SKU_PREFIX = 'INT-TEST-';
const CATEGORY_SLUG_PREFIX = 'int-test-';

async function cleanupBySkuPrefix(): Promise<void> {
  const products = await prisma.product.findMany({
    where: { sku: { startsWith: SKU_PREFIX } },
    select: { id: true, categoryId: true },
  });
  if (products.length === 0) {
    await prisma.category.deleteMany({
      where: { slug: { startsWith: CATEGORY_SLUG_PREFIX } },
    });
    return;
  }

  const productIds = products.map((p) => p.id);

  const orderItems = await prisma.orderItem.findMany({
    where: { productId: { in: productIds } },
    select: { orderId: true },
  });
  const orderIds = [...new Set(orderItems.map((row) => row.orderId))];

  if (orderIds.length > 0) {
    await prisma.payment.deleteMany({ where: { orderId: { in: orderIds } } });
    await prisma.orderItem.deleteMany({ where: { orderId: { in: orderIds } } });
    await prisma.order.deleteMany({ where: { id: { in: orderIds } } });
  }

  const cartItems = await prisma.cartItem.findMany({
    where: { productId: { in: productIds } },
    select: { cartId: true },
  });
  const cartIds = [...new Set(cartItems.map((row) => row.cartId))];

  await prisma.cartItem.deleteMany({ where: { productId: { in: productIds } } });
  if (cartIds.length > 0) {
    await prisma.cart.deleteMany({ where: { id: { in: cartIds } } });
  }

  await prisma.product.deleteMany({ where: { id: { in: productIds } } });

  const categoryIds = [
    ...new Set(
      products
        .map((p) => p.categoryId)
        .filter((id): id is string => typeof id === 'string'),
    ),
  ];
  if (categoryIds.length > 0) {
    await prisma.category.deleteMany({
      where: {
        id: { in: categoryIds },
        slug: { startsWith: CATEGORY_SLUG_PREFIX },
      },
    });
  }
}

describe('inventory + checkout integration', { skip: !runIntegration }, () => {
  const stamp = `${Date.now()}`;
  const sku = `${SKU_PREFIX}${stamp}`;
  const slug = `int-test-product-${stamp}`;
  const categorySlug = `${CATEGORY_SLUG_PREFIX}${stamp}`;

  let productId = '';
  let earlyLotId = '';
  let lateLotId = '';

  before(async () => {
    await cleanupBySkuPrefix();

    const category = await prisma.category.create({
      data: {
        name: `Int Test ${stamp}`,
        slug: categorySlug,
      },
    });

    const product = await prisma.product.create({
      data: {
        sku,
        name: `Integration FIFO ${stamp}`,
        slug,
        categoryId: category.id,
        saleMode: SaleMode.UNIT,
        unitLabel: 'ud',
        priceCents: 100,
        minQty: 1,
        stepQty: 1,
        maxQty: 50,
        status: ProductStatus.PUBLISHED,
        lots: {
          create: [
            {
              quantity: 3,
              reservedQuantity: 0,
              expiresAt: new Date('2030-01-10T00:00:00.000Z'),
              receivedAt: new Date('2026-01-01T00:00:00.000Z'),
            },
            {
              quantity: 10,
              reservedQuantity: 0,
              expiresAt: new Date('2030-06-01T00:00:00.000Z'),
              receivedAt: new Date('2026-01-02T00:00:00.000Z'),
            },
          ],
        },
      },
      include: { lots: { orderBy: { expiresAt: 'asc' } } },
    });

    productId = product.id;
    earlyLotId = product.lots[0]!.id;
    lateLotId = product.lots[1]!.id;
  });

  after(async () => {
    try {
      await cleanupBySkuPrefix();
    } finally {
      await prisma.$disconnect();
    }
  });

  it('reserves FIFO from earliest expiry lot and updates sellable qty', async () => {
    const beforeLots = await prisma.inventoryLot.findMany({
      where: { productId },
      orderBy: { expiresAt: 'asc' },
    });
    assert.equal(getSellableQty(beforeLots), 13);

    const allocations = await inventoryService.reserve(productId, 5);
    assert.deepEqual(allocations, [
      { lotId: earlyLotId, quantity: 3 },
      { lotId: lateLotId, quantity: 2 },
    ]);

    const afterReserve = await prisma.inventoryLot.findMany({
      where: { productId },
      orderBy: { expiresAt: 'asc' },
    });
    const early = afterReserve.find((l) => l.id === earlyLotId)!;
    const late = afterReserve.find((l) => l.id === lateLotId)!;

    assert.equal(early.reservedQuantity, 3);
    assert.equal(early.quantity, 3);
    assert.equal(late.reservedQuantity, 2);
    assert.equal(late.quantity, 10);
    assert.equal(getSellableQty(afterReserve), 8);

    await inventoryService.release(allocations);

    const afterRelease = await prisma.inventoryLot.findMany({
      where: { productId },
    });
    assert.equal(
      afterRelease.every((l) => l.reservedQuantity === 0),
      true,
    );
    assert.equal(getSellableQty(afterRelease), 13);
  });

  it('guest cart checkout marks order PAID and confirms FIFO stock', async () => {
    const guestKey = issueGuestKey();
    await cartService.addItem(
      { guestKey },
      { productId, quantity: 4 },
    );

    const order = await checkoutService.checkout(
      { guestKey },
      { guestEmail: `int-test-${stamp}@example.com` },
    );

    assert.equal(order.status, OrderStatus.PAID);
    assert.equal(order.payment?.status, 'SUCCEEDED');
    assert.equal(order.items.length, 1);
    assert.equal(order.items[0]!.quantity, 4);
    assert.equal(order.totalCents, 400);

    const lots = await prisma.inventoryLot.findMany({
      where: { productId },
      orderBy: { expiresAt: 'asc' },
    });
    const early = lots.find((l) => l.id === earlyLotId)!;
    const late = lots.find((l) => l.id === lateLotId)!;

    // confirm: deduct qty and clear reserved (FIFO: 3 from early, 1 from late)
    assert.equal(early.quantity, 0);
    assert.equal(early.reservedQuantity, 0);
    assert.equal(late.quantity, 9);
    assert.equal(late.reservedQuantity, 0);
    assert.equal(getSellableQty(lots), 9);

    const cart = await prisma.cart.findUnique({ where: { guestKey } });
    assert.ok(cart);
    const remainingItems = await prisma.cartItem.count({
      where: { cartId: cart.id },
    });
    assert.equal(remainingItems, 0);
  });
});
