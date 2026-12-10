/**
 * CLI: reindex RAG DocumentChunk rows.
 * Usage: pnpm --filter @e-fruit/api rag-ingest
 */
import { ragIngestService } from '../services/rag-ingest-service.js';

async function main() {
  const result = await ragIngestService.reindex();
  console.log(JSON.stringify(result, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
