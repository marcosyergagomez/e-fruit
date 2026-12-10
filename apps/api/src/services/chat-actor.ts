/**
 * Resolve chat caller from optional Bearer session.
 * DEMO_ADMIN_TOKEN is NEVER accepted on /chat (prevents public demo privilege escalation).
 * Callers: routes/chat.ts. Roles: GUEST | CUSTOMER | ADMIN (real session only).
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

export async function resolveChatActor(
  authorizationHeader: string | undefined,
): Promise<ChatActor> {
  const token = bearerToken(authorizationHeader);
  if (!token) {
    return { role: 'GUEST', userId: null, email: null };
  }

  const session = verifySessionToken(token);
  if (!session) {
    // Invalid / expired / shared DEMO_ADMIN_TOKEN → guest (no silent admin)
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
