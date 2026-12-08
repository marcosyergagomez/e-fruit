import { createMiddleware } from 'hono/factory';
import { ForbiddenError, UnauthorizedError } from '../domain/errors.js';

export type AuthVariables = {
  role: 'ADMIN' | 'CUSTOMER' | null;
};

function resolveDemoAdminToken(): string {
  return process.env.DEMO_ADMIN_TOKEN ?? 'demo-admin';
}

/**
 * Demo-only admin gate.
 * Accepts `Authorization: Bearer <DEMO_ADMIN_TOKEN>` or `x-demo-role: ADMIN`.
 */
export const requireAdmin = createMiddleware<{ Variables: AuthVariables }>(
  async (c, next) => {
    const demoRole = c.req.header('x-demo-role')?.toUpperCase();
    const auth = c.req.header('authorization');
    const token = resolveDemoAdminToken();

    let isAdmin = demoRole === 'ADMIN';

    if (auth) {
      const [scheme, value] = auth.split(/\s+/, 2);
      if (scheme?.toLowerCase() !== 'bearer' || !value) {
        throw new UnauthorizedError('Invalid Authorization header');
      }
      if (value !== token) {
        throw new UnauthorizedError('Invalid demo admin token');
      }
      isAdmin = true;
    }

    if (!isAdmin) {
      throw new ForbiddenError('Admin role required');
    }

    c.set('role', 'ADMIN');
    await next();
  },
);
