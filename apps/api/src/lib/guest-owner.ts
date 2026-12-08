/**
 * Resolves cart owner from session user OR signed x-guest-key.
 * Callers: routes/cart.ts, routes/checkout.ts. Affected: /cart, /checkout.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
import type { Context } from 'hono';
import { UnauthorizedError, ValidationError } from '../domain/errors.js';
import type { CartOwner } from '../services/cart-service.js';
import { isValidGuestKey } from './guest-key.js';
import { bearerToken, verifySessionToken } from './session.js';

export function ownerFromRequest(c: Context): CartOwner {
  const token = bearerToken(c.req.header('authorization'));
  if (token) {
    const session = verifySessionToken(token);
    if (!session) {
      throw new UnauthorizedError('Invalid or expired session');
    }
    return { userId: session.sub };
  }

  const guestKey = c.req.header('x-guest-key')?.trim();
  if (!guestKey) return {};
  if (!isValidGuestKey(guestKey)) {
    throw new ValidationError('Invalid or unsigned x-guest-key');
  }
  return { guestKey };
}
