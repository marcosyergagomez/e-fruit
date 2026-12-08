/**
 * Simple in-memory rate limit for demo hardening (Phase 1C).
 * Not for multi-instance production; resets with process restart.
 */
import type { Context, MiddlewareHandler, Next } from 'hono';

type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();

export type RateLimitOptions = {
  /** Unique prefix per protected route family. */
  keyPrefix: string;
  /** Max requests per window. */
  max: number;
  /** Window length in ms. */
  windowMs: number;
};

function clientKey(c: Context): string {
  const forwarded = c.req.header('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = c.req.header('x-real-ip')?.trim();
  if (realIp) return realIp;
  return 'anonymous';
}

/** Exported for unit tests; clears all buckets. */
export function resetRateLimitBuckets(): void {
  buckets.clear();
}

function pruneExpiredBuckets(now: number): void {
  if (buckets.size < 500) return;
  for (const [key, bucket] of buckets) {
    if (now >= bucket.resetAt) buckets.delete(key);
  }
}

export function createRateLimit(options: RateLimitOptions): MiddlewareHandler {
  return async (c: Context, next: Next) => {
    const now = Date.now();
    pruneExpiredBuckets(now);
    const key = `${options.keyPrefix}:${clientKey(c)}`;
    let bucket = buckets.get(key);

    if (!bucket || now >= bucket.resetAt) {
      bucket = { count: 0, resetAt: now + options.windowMs };
      buckets.set(key, bucket);
    }

    bucket.count += 1;

    c.header('X-RateLimit-Limit', String(options.max));
    c.header('X-RateLimit-Remaining', String(Math.max(0, options.max - bucket.count)));
    c.header('X-RateLimit-Reset', String(Math.ceil(bucket.resetAt / 1000)));

    if (bucket.count > options.max) {
      return c.json(
        {
          error: {
            code: 'RATE_LIMITED',
            message: 'Too many requests. Try again shortly.',
            details: {
              retryAfterSec: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
            },
          },
        },
        429,
      );
    }

    await next();
  };
}
