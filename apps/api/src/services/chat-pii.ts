/**
 * Redact PII before tool results reach the LLM. Callers: chat-tools.
 */

export function redactEmail(email: string | null | undefined): string | null {
  if (!email) return null;
  const trimmed = email.trim();
  const at = trimmed.indexOf('@');
  if (at <= 0) return '***';
  const local = trimmed.slice(0, at);
  const domain = trimmed.slice(at + 1);
  const visible = local.slice(0, Math.min(1, local.length));
  return `${visible}***@${domain}`;
}

export function stripAccessToken<T extends { accessToken?: unknown }>(
  order: T,
): Omit<T, 'accessToken'> {
  const { accessToken: _drop, ...rest } = order;
  return rest;
}
