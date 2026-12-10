/**
 * Semantic retrieve over DocumentChunk (pgvector cosine distance).
 * Callers: chat-agent-service. Falls back to ILIKE if no embeddings / no API key.
 */
import { prisma, type DocumentChunkSource } from '@e-fruit/db';
import { embedText, toPgVectorLiteral } from '../lib/gemini.js';

export type RagHit = {
  id: string;
  sourceType: DocumentChunkSource;
  sourceId: string;
  title: string;
  content: string;
  distance: number | null;
};

export class RagRetrieveService {
  async retrieve(query: string, limit = 6): Promise<RagHit[]> {
    const trimmed = query.trim();
    if (!trimmed) return [];

    if (process.env.GEMINI_API_KEY?.trim()) {
      try {
        const embedding = await embedText(trimmed);
        const literal = toPgVectorLiteral(embedding);
        const rows = await prisma.$queryRawUnsafe<
          Array<{
            id: string;
            sourceType: DocumentChunkSource;
            sourceId: string;
            title: string;
            content: string;
            distance: number;
          }>
        >(
          `SELECT id, "sourceType", "sourceId", title, content,
                  (embedding <=> '${literal}'::vector) AS distance
           FROM "DocumentChunk"
           WHERE embedding IS NOT NULL
           ORDER BY embedding <=> '${literal}'::vector
           LIMIT ${Number(limit)}`,
        );
        if (rows.length) {
          return rows.map((row) => ({
            id: row.id,
            sourceType: row.sourceType,
            sourceId: row.sourceId,
            title: row.title,
            content: row.content,
            distance: Number(row.distance),
          }));
        }
      } catch {
        // Fall through to text search for demo resilience.
      }
    }

    const rows = await prisma.documentChunk.findMany({
      where: {
        OR: [
          { title: { contains: trimmed, mode: 'insensitive' } },
          { content: { contains: trimmed, mode: 'insensitive' } },
        ],
      },
      take: limit,
      orderBy: { updatedAt: 'desc' },
    });

    if (rows.length) {
      return rows.map((row) => ({
        id: row.id,
        sourceType: row.sourceType,
        sourceId: row.sourceId,
        title: row.title,
        content: row.content,
        distance: null,
      }));
    }

    // Prefer delivery policy over random catalog noise when query has no lexical match.
    const delivery = await prisma.documentChunk.findMany({
      where: { sourceType: 'DOC' },
      take: limit,
      orderBy: { updatedAt: 'desc' },
    });
    return delivery.map((row) => ({
      id: row.id,
      sourceType: row.sourceType,
      sourceId: row.sourceId,
      title: row.title,
      content: row.content,
      distance: null,
    }));
  }

  formatContext(hits: RagHit[]): string {
    if (!hits.length) return '';
    return hits
      .map(
        (hit, i) =>
          `[${i + 1}] (${hit.sourceType}/${hit.sourceId}) ${hit.title}\n${hit.content.slice(0, 1200)}`,
      )
      .join('\n\n');
  }
}

export const ragRetrieveService = new RagRetrieveService();
