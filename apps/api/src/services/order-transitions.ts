/**
 * Pure order status transition rules (grocery fulfillment).
 * Callers: order-fulfillment-service.ts, unit tests. No I/O.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
import { OrderStatus } from '@e-fruit/shared';

const ALLOWED: Record<string, ReadonlySet<string>> = {
  [OrderStatus.PAID]: new Set([OrderStatus.FULFILLING, OrderStatus.CANCELLED]),
  [OrderStatus.FULFILLING]: new Set([OrderStatus.COMPLETED, OrderStatus.CANCELLED]),
  [OrderStatus.COMPLETED]: new Set(),
  [OrderStatus.CANCELLED]: new Set(),
  [OrderStatus.PENDING]: new Set([OrderStatus.CANCELLED]),
};

export function canTransitionOrderStatus(from: string, to: string): boolean {
  return ALLOWED[from]?.has(to) ?? false;
}

/** Billed quantity: fulfilled weigh-in wins over ordered estimate. */
export function billedQuantity(item: {
  quantity: number;
  fulfilledQuantity: number | null;
}): number {
  return item.fulfilledQuantity ?? item.quantity;
}

export function isWeightStillEstimated(item: {
  saleMode: string;
  fulfilledQuantity: number | null;
}): boolean {
  return item.saleMode === 'WEIGHT' && item.fulfilledQuantity == null;
}
