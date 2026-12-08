/**
 * Signed demo session tokens (HMAC). Callers: auth-service, demo-auth, guest-owner.
 * Format: base64url(json).hmac — similar to guest-key, role-aware.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { UserRole } from '@e-fruit/shared';

export type SessionPayload = {
  sub: string;
  email: string;
  role: UserRole;
  exp: number;
};

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function sessionSecret(): string {
  const configured = process.env.AUTH_SECRET?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('AUTH_SECRET is required in production');
  }
  return 'dev-auth-secret';
}

function sign(body: string): string {
  return createHmac('sha256', sessionSecret()).update(body).digest('base64url').slice(0, 22);
}

export function issueSessionToken(input: {
  userId: string;
  email: string;
  role: UserRole;
  now?: Date;
}): string {
  const now = input.now ?? new Date();
  const payload: SessionPayload = {
    sub: input.userId,
    email: input.email,
    role: input.role,
    exp: Math.floor(now.getTime() / 1000) + SESSION_TTL_SECONDS,
  };
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  return `${body}.${sign(body)}`;
}

export function verifySessionToken(
  token: string,
  now: Date = new Date(),
): SessionPayload | null {
  const trimmed = token.trim();
  const dot = trimmed.lastIndexOf('.');
  if (dot <= 0) return null;
  const body = trimmed.slice(0, dot);
  const sig = trimmed.slice(dot + 1);
  const expected = sign(body);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
    if (!payload.sub || !payload.email || !payload.role || !payload.exp) return null;
    if (payload.exp < Math.floor(now.getTime() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function bearerToken(authorizationHeader: string | undefined): string | null {
  if (!authorizationHeader) return null;
  const [scheme, value] = authorizationHeader.split(/\s+/, 2);
  if (scheme?.toLowerCase() !== 'bearer' || !value) return null;
  return value.trim();
}
