import { SaleMode } from '@e-fruit/shared';

export type PriceableProduct = {
  saleMode: SaleMode;
  priceCents: number;
};

/**
 * Calculates estimated line totals.
 * WEIGHT mode returns an estimate; fulfillment may adjust final weight later.
 */
export function calculateLineCents(product: PriceableProduct, quantity: number): number {
  if (quantity <= 0) {
    throw new Error('Quantity must be greater than zero');
  }

  if (product.saleMode === SaleMode.UNIT) {
    return Math.round(product.priceCents * quantity);
  }

  return Math.round(product.priceCents * quantity);
}
