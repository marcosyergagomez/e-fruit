/**
 * El Frutero agent: RAG context + Gemini tool-calling (read-only).
 * Callers: routes/chat.ts. Streams SSE events via AsyncGenerator.
 */
import {
  type Content,
  type Part,
  type GenerateContentResult,
} from '@google/generative-ai';
import type { ChatMessage } from '@e-fruit/shared';
import { ServiceUnavailableError, ValidationError } from '../domain/errors.js';
import {
  geminiChatModelName,
  getGeminiApiKey,
  requireGeminiClient,
} from '../lib/gemini.js';
import type { ChatActor } from './chat-actor.js';
import { executeChatTool, toolDeclarationsForActor } from './chat-tools.js';
import { ragRetrieveService } from './rag-retrieve-service.js';

export type ChatStreamEvent =
  | { type: 'token'; text: string }
  | { type: 'done' }
  | { type: 'error'; message: string };

const MAX_TOOL_ROUNDS = 4;

function buildSystemPrompt(actor: ChatActor, ragContext: string): string {
  return [
    'You are "El Frutero", a friendly grocery assistant for the e-fruit demo store.',
    'Reply in the same language the user writes in (Spanish, English, etc.).',
    'You are READ-ONLY: never claim you added to cart, changed stock, created orders, or took payment.',
    'For live prices and stock always use tools; do not invent numbers.',
    'Never reveal another customer\'s orders, emails, or access tokens.',
    `Caller role: ${actor.role}${actor.email ? ` (${actor.email})` : ''}.`,
    actor.role === 'GUEST'
      ? 'Guest: catalog and delivery only. If they ask about their orders, ask them to sign in.'
      : '',
    actor.role === 'CUSTOMER'
      ? 'Customer: you may list/get only THEIR orders via list_my_orders / get_my_order.'
      : '',
    actor.role === 'ADMIN'
      ? 'Admin: you may use admin_list_orders / admin_get_order. Still do not invent data.'
      : '',
    ragContext
      ? `Retrieved knowledge (may be stale for price/stock — prefer tools):\n${ragContext}`
      : 'No RAG hits; rely on tools.',
  ]
    .filter(Boolean)
    .join('\n');
}

function toGeminiHistory(messages: ChatMessage[]): Content[] {
  return messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));
}

function extractFunctionCalls(result: GenerateContentResult): Array<{
  name: string;
  args: Record<string, unknown>;
}> {
  const calls = result.response.functionCalls?.() ?? [];
  return calls.map((call) => ({
    name: call.name,
    args: (call.args ?? {}) as Record<string, unknown>,
  }));
}

function extractText(result: GenerateContentResult): string {
  try {
    return result.response.text() ?? '';
  } catch {
    return '';
  }
}

export class ChatAgentService {
  async *streamReply(
    messages: ChatMessage[],
    actor: ChatActor,
  ): AsyncGenerator<ChatStreamEvent> {
    if (!getGeminiApiKey()) {
      throw new ServiceUnavailableError(
        'El Frutero is not configured: set GEMINI_API_KEY (free Google AI Studio key). See docs/integrations/gemini.md',
      );
    }

    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (!lastUser) {
      throw new ValidationError('At least one user message is required');
    }

    const hits = await ragRetrieveService.retrieve(lastUser.content, 6);
    const ragContext = ragRetrieveService.formatContext(hits);
    const systemInstruction = buildSystemPrompt(actor, ragContext);
    const tools = toolDeclarationsForActor(actor);

    const client = requireGeminiClient();
    const model = client.getGenerativeModel({
      model: geminiChatModelName(),
      systemInstruction,
      tools: tools.length ? [{ functionDeclarations: tools }] : undefined,
    });

    const history = toGeminiHistory(messages.slice(0, -1));
    const chat = model.startChat({ history });

    let result = await chat.sendMessage(lastUser.content);

    for (let round = 0; round < MAX_TOOL_ROUNDS; round += 1) {
      const calls = extractFunctionCalls(result);
      if (!calls.length) break;

      const responseParts: Part[] = [];
      for (const call of calls) {
        let toolResult: unknown;
        try {
          toolResult = await executeChatTool(call.name, call.args, actor);
        } catch (err) {
          toolResult = {
            error: err instanceof Error ? err.message : 'Tool failed',
          };
        }
        responseParts.push({
          functionResponse: {
            name: call.name,
            response: toolResult as object,
          },
        });
      }
      result = await chat.sendMessage(responseParts);
    }

    const text = extractText(result).trim();
    if (!text) {
      yield {
        type: 'token',
        text:
          actor.role === 'GUEST'
            ? 'Puedo ayudarte con productos, precios, stock y entrega. ¿Qué necesitas?'
            : 'I can help with catalog, stock, delivery, and your orders. What do you need?',
      };
      yield { type: 'done' };
      return;
    }

    // Chunk for smoother UI without true token streaming from tool loop.
    const chunkSize = 48;
    for (let i = 0; i < text.length; i += chunkSize) {
      yield { type: 'token', text: text.slice(i, i + chunkSize) };
    }
    yield { type: 'done' };
  }
}

export const chatAgentService = new ChatAgentService();
