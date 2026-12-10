-- Phase 2 RAG: pgvector + DocumentChunk for El Frutero.
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TYPE "DocumentChunkSource" AS ENUM ('PRODUCT', 'DOC');

CREATE TABLE "DocumentChunk" (
    "id" TEXT NOT NULL,
    "sourceType" "DocumentChunkSource" NOT NULL,
    "sourceId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "embedding" vector(768),
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DocumentChunk_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "DocumentChunk_sourceType_sourceId_key" ON "DocumentChunk"("sourceType", "sourceId");

CREATE INDEX "DocumentChunk_sourceType_idx" ON "DocumentChunk"("sourceType");
