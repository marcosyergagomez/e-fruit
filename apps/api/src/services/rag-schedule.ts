/**
 * Fire-and-forget RAG reindex after catalog changes. Callers: product-service, catalog-import.
 * Never blocks the HTTP request; failures are logged only.
 */
import { ragIngestService } from './rag-ingest-service.js';

let pending: Promise<void> | null = null;

export function scheduleRagReindex(reason: string): void {
  if (!process.env.GEMINI_API_KEY?.trim()) {
    return;
  }
  if (pending) return;

  pending = ragIngestService
    .reindex()
    .then((result) => {
      console.info(
        JSON.stringify({
          scope: 'el-frutero',
          event: 'rag_reindex_ok',
          reason,
          ...result,
        }),
      );
    })
    .catch((err) => {
      console.warn(
        JSON.stringify({
          scope: 'el-frutero',
          event: 'rag_reindex_error',
          reason,
          error: err instanceof Error ? err.message : 'reindex failed',
        }),
      );
    })
    .finally(() => {
      pending = null;
    });
}
