/**
 * Auth routes. Callers: app.ts → /auth. Affected API: POST /auth/login, GET /auth/me.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
import { Hono } from 'hono';
import { UnauthorizedError } from '../domain/errors.js';
import { bearerToken } from '../lib/session.js';
import { createRateLimit } from '../middleware/rate-limit.js';
import { authService } from '../services/auth-service.js';

export const authRoutes = new Hono();

authRoutes.post(
  '/login',
  createRateLimit({ keyPrefix: 'auth-login', windowMs: 60_000, max: 20 }),
  async (c) => {
    const body = await c.req.json();
    const result = await authService.login(body);
    return c.json(result);
  },
);

authRoutes.get('/me', async (c) => {
  const token = bearerToken(c.req.header('authorization'));
  if (!token) {
    throw new UnauthorizedError('Missing Authorization bearer token');
  }
  const user = await authService.meFromToken(token);
  return c.json({ user });
});
