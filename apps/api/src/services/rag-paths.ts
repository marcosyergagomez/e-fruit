/**
 * Resolve monorepo docs paths for RAG ingest. Callers: rag-ingest-service.
 */
import { existsSync } from 'node:fs';
import path from 'node:path';

const DELIVERY_REL = path.join('docs', 'ai', 'delivery-sla.md');

export function resolveDeliverySlaPath(): string | null {
  const candidates = [
    path.resolve(process.cwd(), DELIVERY_REL),
    path.resolve(process.cwd(), '..', '..', DELIVERY_REL),
    path.resolve(process.cwd(), '..', DELIVERY_REL),
  ];
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate;
  }
  return null;
}
