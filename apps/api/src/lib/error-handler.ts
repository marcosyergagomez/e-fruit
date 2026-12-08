import type { Context } from 'hono';
import { ZodError } from 'zod';
import { AppError } from '../domain/errors.js';

export function toErrorResponse(err: unknown, c: Context) {
  if (err instanceof AppError) {
    return c.json(
      {
        error: {
          code: err.code,
          message: err.message,
          details: err.details ?? null,
        },
      },
      err.status as 400 | 401 | 403 | 404 | 409,
    );
  }

  if (err instanceof ZodError) {
    return c.json(
      {
        error: {
          code: 'VALIDATION',
          message: 'Validation failed',
          details: err.flatten(),
        },
      },
      400,
    );
  }

  console.error('[api] unhandled error', err);
  return c.json(
    {
      error: {
        code: 'INTERNAL',
        message: 'Internal server error',
        details: null,
      },
    },
    500,
  );
}
