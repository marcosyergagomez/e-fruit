/**
 * POST /chat — El Frutero SSE stream (read-only agent).
 */
import { Hono } from 'hono';
import { chatRequestSchema } from '@e-fruit/shared';
import { stream } from 'hono/streaming';
import { ValidationError } from '../domain/errors.js';
import { createRateLimit } from '../middleware/rate-limit.js';
import { resolveChatActor } from '../services/chat-actor.js';
import { chatAgentService } from '../services/chat-agent-service.js';

export const chatRoutes = new Hono();

chatRoutes.post(
  '/',
  createRateLimit({ keyPrefix: 'chat', max: 20, windowMs: 60_000 }),
  async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = chatRequestSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError('Invalid chat payload', parsed.error.flatten());
    }

    const actor = await resolveChatActor(c.req.header('authorization'));

    c.header('Content-Type', 'text/event-stream; charset=utf-8');
    c.header('Cache-Control', 'no-cache');
    c.header('Connection', 'keep-alive');

    return stream(c, async (sse) => {
      try {
        for await (const event of chatAgentService.streamReply(parsed.data.messages, actor)) {
          await sse.write(`data: ${JSON.stringify(event)}\n\n`);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Chat failed';
        const code =
          err && typeof err === 'object' && 'code' in err
            ? String((err as { code: unknown }).code)
            : 'CHAT_ERROR';
        await sse.write(
          `data: ${JSON.stringify({ type: 'error', message, code })}\n\n`,
        );
      }
    });
  },
);
