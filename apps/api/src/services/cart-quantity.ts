/**
 * Pure quantity rules for cart lines (UNIT and WEIGHT).
 * Callers: cart-service.ts (add/update), unit tests in cart-checkout.test.ts.
 */

export type QtyConstraints = {
  minQty: number;
  stepQty: number;
  maxQty: number | null;
};

const QTY_EPS = 1e-9;

export function isValidCartQuantity(quantity: number, constraints: QtyConstraints): boolean {
  if (!(quantity > 0) || !Number.isFinite(quantity)) return false;
  if (quantity + QTY_EPS < constraints.minQty) return false;
  if (constraints.maxQty != null && quantity - QTY_EPS > constraints.maxQty) return false;
  if (!(constraints.stepQty > 0)) return false;

  const stepsFromMin = (quantity - constraints.minQty) / constraints.stepQty;
  return Math.abs(stepsFromMin - Math.round(stepsFromMin)) < 1e-6;
}

export function assertValidCartQuantity(
  quantity: number,
  constraints: QtyConstraints,
): void {
  if (!isValidCartQuantity(quantity, constraints)) {
    throw new Error(
      `Quantity ${quantity} violates min=${constraints.minQty} step=${constraints.stepQty}` +
        (constraints.maxQty != null ? ` max=${constraints.maxQty}` : ''),
    );
  }
}
