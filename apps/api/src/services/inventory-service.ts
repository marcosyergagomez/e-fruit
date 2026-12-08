import { prisma, type Prisma } from '@e-fruit/db';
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

type DbClient = Prisma.TransactionClient | typeof prisma;

/** Sellable units on a lot = physical qty minus reserved. */
export function lotSellableQty(lot: SellableLot): number {
  return Math.max(0, lot.quantity - lot.reservedQuantity);
}

export function isLotExpired(lot: { expiresAt: Date | null }, now: Date = new Date()): boolean {
  return lot.expiresAt != null && lot.expiresAt.getTime() < now.getTime();
}

/** Active (non-expired) lots only — expired inventory is not sellable. */
export function filterActiveLots<T extends { expiresAt: Date | null }>(
  lots: T[],
  now: Date = new Date(),
): T[] {
  return lots.filter((lot) => !isLotExpired(lot, now));
}

/** FIFO/FEFO: earliest expiresAt first; null expiresAt sorted last; then receivedAt if present. */
export function sortLotsFifo<
  T extends { expiresAt: Date | null; receivedAt?: Date },
>(lots: T[]): T[] {
  return [...lots].sort((a, b) => {
    if (a.expiresAt === null && b.expiresAt === null) {
      const aRecv = a.receivedAt?.getTime() ?? 0;
      const bRecv = b.receivedAt?.getTime() ?? 0;
      return aRecv - bRecv;
    }
    if (a.expiresAt === null) return 1;
    if (b.expiresAt === null) return -1;
    const byExpiry = a.expiresAt.getTime() - b.expiresAt.getTime();
    if (byExpiry !== 0) return byExpiry;
    const aRecv = a.receivedAt?.getTime() ?? 0;
    const bRecv = b.receivedAt?.getTime() ?? 0;
    return aRecv - bRecv;
  });
}

export function getSellableQty(lots: SellableLot[], now: Date = new Date()): number {
  return filterActiveLots(lots, now).reduce((sum, lot) => sum + lotSellableQty(lot), 0);
}

/**
 * Plans a FIFO reservation across non-expired lots without mutating state.
 * Throws InsufficientStockError when sellable qty is below requested.
 */
export function planFifoReservation(
  lots: SellableLot[],
  quantity: number,
  now: Date = new Date(),
): FifoAllocation[] {
  if (quantity <= 0) {
    throw new InsufficientStockError('Quantity must be greater than zero');
  }

  const active = filterActiveLots(lots, now);
  const sellable = getSellableQty(active, now);
  if (sellable < quantity) {
    throw new InsufficientStockError('Insufficient sellable stock', {
      requested: quantity,
      available: sellable,
    });
  }

  let remaining = quantity;
  const allocations: FifoAllocation[] = [];

  for (const lot of sortLotsFifo(active)) {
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
  async getSellableQtyForProduct(productId: string, now: Date = new Date()): Promise<number> {
    const lots = await inventoryLotRepository.findByProductId(productId);
    return getSellableQty(lots, now);
  }

  /**
   * Atomically reserve sellable stock FIFO (conditional UPDATE).
   * Concurrent checkouts cannot oversell the same lot.
   */
  async reserve(
    productId: string,
    quantity: number,
    client: DbClient = prisma,
  ): Promise<FifoAllocation[]> {
    const lots = await inventoryLotRepository.findByProductId(productId, client);
    const allocations = planFifoReservation(lots, quantity);

    for (const allocation of allocations) {
      const updated = await inventoryLotRepository.tryIncrementReserved(
        allocation.lotId,
        allocation.quantity,
        client,
      );
      if (!updated) {
        throw new InsufficientStockError('Insufficient sellable stock under concurrency', {
          lotId: allocation.lotId,
          requested: allocation.quantity,
        });
      }
    }

    return allocations;
  }

  /** Confirm reservation: deduct quantity and clear reserved portion (conditional). */
  async confirm(allocations: FifoAllocation[], client: DbClient = prisma): Promise<void> {
    if (allocations.length === 0) return;

    for (const allocation of allocations) {
      const updated = await inventoryLotRepository.tryConfirmReservation(
        allocation.lotId,
        allocation.quantity,
        client,
      );
      if (!updated) {
        throw new InsufficientStockError('Could not confirm stock reservation', {
          lotId: allocation.lotId,
          quantity: allocation.quantity,
        });
      }
    }
  }

  /** Release a prior reservation (conditional decrement). */
  async release(allocations: FifoAllocation[], client: DbClient = prisma): Promise<void> {
    if (allocations.length === 0) return;

    for (const allocation of allocations) {
      await inventoryLotRepository.tryReleaseReservation(
        allocation.lotId,
        allocation.quantity,
        client,
      );
    }
  }

  /**
   * Restock after cancel or lighter weigh-in: append a non-expiring lot
   * so FIFO keeps existing dated lots first.
   * Callers: order-fulfillment-service (cancel / weight adjust).
   */
  async restock(productId: string, quantity: number, client: DbClient = prisma): Promise<void> {
    if (!(quantity > 0) || !Number.isFinite(quantity)) {
      throw new InsufficientStockError('Restock quantity must be a finite number greater than zero');
    }
    await inventoryLotRepository.createLot(
      {
        productId,
        quantity,
        reservedQuantity: 0,
        expiresAt: null,
      },
      client,
    );
  }
}

export const inventoryService = new InventoryService();

