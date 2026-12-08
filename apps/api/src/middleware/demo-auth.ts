/**
 * Admin gate: DEMO_ADMIN_TOKEN bearer OR signed ADMIN session.
 * Callers: admin product/catalog/orders routes. Affected: /admin/*.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
import { createMiddleware } from 'hono/factory';
import { timingSafeEqual } from 'node:crypto';
import { UserRole } from '@e-fruit/shared';
import { prisma } from '@e-fruit/db';
import { ForbiddenError, UnauthorizedError } from '../domain/errors.js';
import { bearerToken, verifySessionToken } from '../lib/session.js';

export type AuthVariables = {
  role: 'ADMIN' | 'CUSTOMER' | null;
  userId: string | null;
};

function resolveDemoAdminToken(): string {
  const configured = process.env.DEMO_ADMIN_TOKEN?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('DEMO_ADMIN_TOKEN is required in production');
  }
  return 'demo-admin';
}

function tokensEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) return false;
  return timingSafeEqual(aBuf, bBuf);
}

/** Header role bypass is only for local demos — never in production. */
function allowDemoRoleHeader(): boolean {
  return process.env.NODE_ENV !== 'production';
}

/**
 * Accepts `Authorization: Bearer <DEMO_ADMIN_TOKEN>` or ADMIN session token.
 * Optionally accepts `x-demo-role: ADMIN` when NODE_ENV !== 'production'.
 */
export const requireAdmin = createMiddleware<{ Variables: AuthVariables }>(
  async (c, next) => {
    const demoRole = c.req.header('x-demo-role')?.toUpperCase();
    const token = bearerToken(c.req.header('authorization'));

    let isAdmin = false;
    let userId: string | null = null;

    if (allowDemoRoleHeader() && demoRole === 'ADMIN') {
      isAdmin = true;
    }

    if (token) {
      const shared = resolveDemoAdminToken();
      if (tokensEqual(token, shared)) {
        isAdmin = true;
      } else {
        const session = verifySessionToken(token);
        if (!session) {
          throw new UnauthorizedError('Invalid Authorization bearer token');
        }
        const user = await prisma.user.findUnique({ where: { id: session.sub } });
        if (!user || user.role !== UserRole.ADMIN) {
          throw new ForbiddenError('Admin role required');
        }
        isAdmin = true;
        userId = user.id;
      }
    }

    if (!isAdmin) {
      throw new ForbiddenError('Admin role required');
    }

    c.set('role', 'ADMIN');
    c.set('userId', userId);
    await next();
  },
);
