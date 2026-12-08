import { prisma } from '@e-fruit/db';
import { InsufficientStockError } from '../domain/errors.js';
import { inventoryLotRepository } from '../repositories/inventory-lot-repository.js';

export type SellableLot = {
  id: string;
  quantity: number;
  reservedQuantity: number;
  expiresAt: Date | null;
};

export type FifoAllocation = {
  lotId: string;
  quantity: number;
};

/** Sellable units on a lot = physical qty minus reserved. */
export function lotSellableQty(lot: SellableLot): number {
  return Math.max(0, lot.quantity - lot.reservedQuantity);
}

/** FIFO: earliest expiresAt first; null expiresAt sorted last. */
export function sortLotsFifo<T extends { expiresAt: Date | null }>(lots: T[]): T[] {
  return [...lots].sort((a, b) => {
    if (a.expiresAt === null && b.expiresAt === null) return 0;
    if (a.expiresAt === null) return 1;
    if (b.expiresAt === null) return -1;
    return a.expiresAt.getTime() - b.expiresAt.getTime();
  });
}

export function getSellableQty(lots: SellableLot[]): number {
  return lots.reduce((sum, lot) => sum + lotSellableQty(lot), 0);
}

/**
 * Plans a FIFO reservation across lots without mutating state.
 * Throws InsufficientStockError when sellable qty is below requested.
 */
export function planFifoReservation(lots: SellableLot[], quantity: number): FifoAllocation[] {
  if (quantity <= 0) {
    throw new InsufficientStockError('Quantity must be greater than zero');
  }

  const sellable = getSellableQty(lots);
  if (sellable < quantity) {
    throw new InsufficientStockError('Insufficient sellable stock', {
      requested: quantity,
      available: sellable,
    });
  }

  let remaining = quantity;
  const allocations: FifoAllocation[] = [];

  for (const lot of sortLotsFifo(lots)) {
    if (remaining <= 0) break;
    const available = lotSellableQty(lot);
    if (available <= 0) continue;
    const take = Math.min(available, remaining);
    allocations.push({ lotId: lot.id, quantity: take });
    remaining -= take;
  }

  return allocations;
}

export class InventoryService {
  async getSellableQtyForProduct(productId: string): Promise<number> {
    const lots = await inventoryLotRepository.findByProductId(productId);
    return getSellableQty(lots);
  }

  /** Reserve sellable stock FIFO (increments reservedQuantity). */
  async reserve(productId: string, quantity: number): Promise<FifoAllocation[]> {
    const lots = await inventoryLotRepository.findByProductId(productId);
    const allocations = planFifoReservation(lots, quantity);
    const byId = new Map(lots.map((l) => [l.id, l]));

    await inventoryLotRepository.updateLotsInTransaction(
      allocations.map((a) => {
        const lot = byId.get(a.lotId)!;
        return {
          id: a.lotId,
          reservedQuantity: lot.reservedQuantity + a.quantity,
        };
      }),
    );

    return allocations;
  }

  /** Confirm reservation: deduct quantity and clear reserved portion. */
  async confirm(allocations: FifoAllocation[]): Promise<void> {
    if (allocations.length === 0) return;

    await prisma.$transaction(async (tx) => {
      for (const allocation of allocations) {
        const lot = await tx.inventoryLot.findUniqueOrThrow({
          where: { id: allocation.lotId },
        });
        await tx.inventoryLot.update({
          where: { id: allocation.lotId },
          data: {
            quantity: lot.quantity - allocation.quantity,
            reservedQuantity: Math.max(0, lot.reservedQuantity - allocation.quantity),
          },
        });
      }
    });
  }

  /** Release a prior reservation (decrements reservedQuantity). */
  async release(allocations: FifoAllocation[]): Promise<void> {
    if (allocations.length === 0) return;

    await prisma.$transaction(async (tx) => {
      for (const allocation of allocations) {
        const lot = await tx.inventoryLot.findUniqueOrThrow({
          where: { id: allocation.lotId },
        });
        await tx.inventoryLot.update({
          where: { id: allocation.lotId },
          data: {
            reservedQuantity: Math.max(0, lot.reservedQuantity - allocation.quantity),
          },
        });
      }
    });
  }
}

export const inventoryService = new InventoryService();
