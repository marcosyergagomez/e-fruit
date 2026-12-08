import { prisma, type InventoryLot, type Prisma } from '@e-fruit/db';

type DbClient = Prisma.TransactionClient | typeof prisma;

export class InventoryLotRepository {
  async findByProductId(
    productId: string,
    client: DbClient = prisma,
  ): Promise<InventoryLot[]> {
    return client.inventoryLot.findMany({
      where: { productId },
      orderBy: [{ expiresAt: 'asc' }, { receivedAt: 'asc' }],
    });
  }

  /**
   * Sync imported stock without wiping live reservations.
   * Deletes zero-reservation lots, then creates a lot for (importedQty - stillReserved)
   * so sellable ≈ imported qty without double-counting reserved leftovers.
   * Callers: catalog-import-service. User: improve short ecommerce gaps.
   */
  async replaceProductStock(
    productId: string,
    quantity: number,
    expiresAt: Date | null,
  ): Promise<InventoryLot | null> {
    return prisma.$transaction(async (tx) => {
      const reservedAgg = await tx.inventoryLot.aggregate({
        where: { productId },
        _sum: { reservedQuantity: true },
      });
      const stillReserved = reservedAgg._sum.reservedQuantity ?? 0;

      await tx.inventoryLot.deleteMany({
        where: { productId, reservedQuantity: 0 },
      });

      const openQty = Math.max(0, quantity - stillReserved);
      if (openQty <= 0 && stillReserved > 0) {
        return null;
      }

      return tx.inventoryLot.create({
        data: {
          productId,
          quantity: openQty,
          reservedQuantity: 0,
          expiresAt,
        },
      });
    });
  }

  async createLot(
    data: {
      productId: string;
      quantity: number;
      reservedQuantity?: number;
      expiresAt?: Date | null;
    },
    client: DbClient = prisma,
  ): Promise<InventoryLot> {
    return client.inventoryLot.create({
      data: {
        productId: data.productId,
        quantity: data.quantity,
        reservedQuantity: data.reservedQuantity ?? 0,
        expiresAt: data.expiresAt ?? null,
      },
    });
  }


  async updateLot(
    id: string,
    data: Prisma.InventoryLotUpdateInput,
  ): Promise<InventoryLot> {
    return prisma.inventoryLot.update({ where: { id }, data });
  }

  /**
   * Atomically increment reservedQuantity only if sellable >= qty.
   * Returns false when the conditional update matched 0 rows.
   */
  async tryIncrementReserved(
    id: string,
    quantity: number,
    client: DbClient = prisma,
  ): Promise<boolean> {
    const result = await client.$executeRaw`
      UPDATE "InventoryLot"
      SET "reservedQuantity" = "reservedQuantity" + ${quantity},
          "updatedAt" = NOW()
      WHERE id = ${id}
        AND ("quantity" - "reservedQuantity") >= ${quantity}
    `;
    return result === 1;
  }

  async tryConfirmReservation(
    id: string,
    quantity: number,
    client: DbClient = prisma,
  ): Promise<boolean> {
    const result = await client.$executeRaw`
      UPDATE "InventoryLot"
      SET quantity = quantity - ${quantity},
          "reservedQuantity" = "reservedQuantity" - ${quantity},
          "updatedAt" = NOW()
      WHERE id = ${id}
        AND "reservedQuantity" >= ${quantity}
        AND quantity >= ${quantity}
    `;
    return result === 1;
  }

  async tryReleaseReservation(
    id: string,
    quantity: number,
    client: DbClient = prisma,
  ): Promise<boolean> {
    const result = await client.$executeRaw`
      UPDATE "InventoryLot"
      SET "reservedQuantity" = GREATEST(0, "reservedQuantity" - ${quantity}),
          "updatedAt" = NOW()
      WHERE id = ${id}
        AND "reservedQuantity" >= ${quantity}
    `;
    return result === 1;
  }
}

export const inventoryLotRepository = new InventoryLotRepository();
