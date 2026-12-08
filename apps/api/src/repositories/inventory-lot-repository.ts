import { prisma, type InventoryLot, type Prisma } from '@e-fruit/db';

export class InventoryLotRepository {
  async findByProductId(productId: string): Promise<InventoryLot[]> {
    return prisma.inventoryLot.findMany({
      where: { productId },
      orderBy: [{ expiresAt: 'asc' }, { receivedAt: 'asc' }],
    });
  }

  async replaceProductStock(
    productId: string,
    quantity: number,
    expiresAt: Date | null,
  ): Promise<InventoryLot> {
    return prisma.$transaction(async (tx) => {
      await tx.inventoryLot.deleteMany({ where: { productId } });
      return tx.inventoryLot.create({
        data: {
          productId,
          quantity,
          reservedQuantity: 0,
          expiresAt,
        },
      });
    });
  }

  async updateLot(
    id: string,
    data: Prisma.InventoryLotUpdateInput,
  ): Promise<InventoryLot> {
    return prisma.inventoryLot.update({ where: { id }, data });
  }

  async updateLotsInTransaction(
    updates: Array<{ id: string; quantity?: number; reservedQuantity?: number }>,
  ): Promise<void> {
    await prisma.$transaction(
      updates.map((u) =>
        prisma.inventoryLot.update({
          where: { id: u.id },
          data: {
            ...(u.quantity !== undefined ? { quantity: u.quantity } : {}),
            ...(u.reservedQuantity !== undefined
              ? { reservedQuantity: u.reservedQuantity }
              : {}),
          },
        }),
      ),
    );
  }
}

export const inventoryLotRepository = new InventoryLotRepository();
