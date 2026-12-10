/**
 * Resolve chat caller from optional Bearer session / demo admin token.
 * Callers: routes/chat.ts. Roles: GUEST | CUSTOMER | ADMIN.
 */
import { UserRole } from '@e-fruit/shared';
import { prisma } from '@e-fruit/db';
import { bearerToken, verifySessionToken } from '../lib/session.js';

export type ChatActorRole = 'GUEST' | 'CUSTOMER' | 'ADMIN';

export type ChatActor = {
  role: ChatActorRole;
  userId: string | null;
  email: string | null;
};

function resolveDemoAdminToken(): string {
  const configured = process.env.DEMO_ADMIN_TOKEN?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('DEMO_ADMIN_TOKEN is required in production');
  }
  return 'demo-admin';
}

export async function resolveChatActor(
  authorizationHeader: string | undefined,
): Promise<ChatActor> {
  const token = bearerToken(authorizationHeader);
  if (!token) {
    return { role: 'GUEST', userId: null, email: null };
  }

  if (token === resolveDemoAdminToken()) {
    return { role: 'ADMIN', userId: null, email: null };
  }

  const session = verifySessionToken(token);
  if (!session) {
    return { role: 'GUEST', userId: null, email: null };
  }

  const user = await prisma.user.findUnique({ where: { id: session.sub } });
  if (!user) {
    return { role: 'GUEST', userId: null, email: null };
  }

  if (user.role === UserRole.ADMIN) {
    return { role: 'ADMIN', userId: user.id, email: user.email };
  }

  return { role: 'CUSTOMER', userId: user.id, email: user.email };
}
