import { SaleMode } from '@e-fruit/shared';
import { ValidationError } from '../domain/errors.js';

export type PriceableProduct = {
  saleMode: SaleMode;
  priceCents: number;
};

export type LinePriceResult = {
  lineCents: number;
  /** WEIGHT lines are estimates until fulfillment weighs the item. */
  isEstimate: boolean;
};

/**
 * Calculates estimated line totals in integer cents.
 * UNIT → priceCents × quantity (count).
 * WEIGHT → priceCents × kg (estimate; fulfillment may adjust).
 */
export function calculateLineCents(product: PriceableProduct, quantity: number): number {
  return calculateLinePrice(product, quantity).lineCents;
}

export function calculateLinePrice(
  product: PriceableProduct,
  quantity: number,
): LinePriceResult {
  if (!(quantity > 0) || !Number.isFinite(quantity)) {
    throw new ValidationError('Quantity must be a finite number greater than zero', {
      quantity,
    });
  }

  const lineCents = Math.round(product.priceCents * quantity);

  return {
    lineCents,
    isEstimate: product.saleMode === SaleMode.WEIGHT,
  };
}

export function formatUnitPriceLabel(product: PriceableProduct & { unitLabel: string }): string {
  const euros = (product.priceCents / 100).toFixed(2);
  if (product.saleMode === SaleMode.WEIGHT) {
    return `${euros} €/${product.unitLabel || 'kg'}`;
  }
  return `${euros} €/${product.unitLabel || 'ud'}`;
}

