/**
 * Google Gemini client (free tier). Callers: chat-agent, rag-ingest, rag-retrieve.
 * Requires GEMINI_API_KEY. Never import from apps/web.
 */
import { GoogleGenerativeAI } from '@google/generative-ai';

export const GEMINI_EMBEDDING_MODEL = 'text-embedding-004';
export const GEMINI_EMBEDDING_DIMS = 768;

export function geminiChatModelName(): string {
  return process.env.GEMINI_CHAT_MODEL?.trim() || 'gemini-2.0-flash';
}

export function getGeminiApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  return key || null;
}

export function requireGeminiClient(): GoogleGenerativeAI {
  const key = getGeminiApiKey();
  if (!key) {
    throw new Error('GEMINI_API_KEY is not configured');
  }
  return new GoogleGenerativeAI(key);
}

/** Format float[] as pgvector literal: [0.1,0.2,...] */
export function toPgVectorLiteral(values: number[]): string {
  return `[${values.join(',')}]`;
}

export async function embedText(text: string): Promise<number[]> {
  const client = requireGeminiClient();
  const model = client.getGenerativeModel({ model: GEMINI_EMBEDDING_MODEL });
  const result = await model.embedContent(text.slice(0, 8000));
  const values = result.embedding.values;
  if (!values?.length) {
    throw new Error('Empty embedding from Gemini');
  }
  return values;
}
