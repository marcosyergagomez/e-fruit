/**
 * Demo credential login against User table. Callers: routes/auth.ts.
 * API: POST /auth/login, GET /auth/me. Session HMAC via lib/session.ts.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
import { loginBodySchema, UserRole } from '@e-fruit/shared';
import { prisma } from '@e-fruit/db';
import { UnauthorizedError, ValidationError } from '../domain/errors.js';
import { demoPasswordMatches } from '../lib/demo-password.js';
import { issueSessionToken, verifySessionToken, type SessionPayload } from '../lib/session.js';

export type AuthUserDto = {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
};

export type LoginResult = {
  token: string;
  user: AuthUserDto;
};

export class AuthService {
  async login(raw: unknown): Promise<LoginResult> {
    const parsed = loginBodySchema.safeParse(raw);
    if (!parsed.success) {
      throw new ValidationError('Invalid login body', parsed.error.flatten());
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !demoPasswordMatches(parsed.data.password, user.passwordHash)) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const token = issueSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role as UserRole,
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role as UserRole,
      },
    };
  }

  async meFromToken(token: string): Promise<AuthUserDto> {
    const session = verifySessionToken(token);
    if (!session) {
      throw new UnauthorizedError('Invalid or expired session');
    }
    return this.userFromSession(session);
  }

  async userFromSession(session: SessionPayload): Promise<AuthUserDto> {
    const user = await prisma.user.findUnique({ where: { id: session.sub } });
    if (!user) {
      throw new UnauthorizedError('Invalid or expired session');
    }
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role as UserRole,
    };
  }
}

export const authService = new AuthService();
