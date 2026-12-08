/**
 * Browser session storage for demo auth. Callers: lib/api.ts, ShopNav, admin/login.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
import type { UserRole } from '@e-fruit/shared';

const TOKEN_KEY = 'e-fruit-session-token';
const USER_KEY = 'e-fruit-session-user';

export type SessionUser = {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
};

export function getSessionToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getSessionUser(): SessionUser | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionUser;
  } catch {
    return null;
  }
}

export function setSession(token: string, user: SessionUser): void {
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
}

export function isAdminSession(): boolean {
  return getSessionUser()?.role === 'ADMIN';
}
