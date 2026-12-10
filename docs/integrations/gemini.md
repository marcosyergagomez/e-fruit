# Integración: Google Gemini (El Frutero)

## Objetivo

Proveedor LLM + embeddings **gratuitos** (Google AI Studio) para el chat de solo lectura Fase 2:
respuesta comercial sobre catálogo/stock/entrega, con tool-calling a la API y RAG en Postgres (pgvector).

## Datos

- Variable: `GEMINI_API_KEY` (nunca en el repo; ver `.env.example`).
- Modelo chat (demo): `gemini-2.0-flash` (configurable con `GEMINI_CHAT_MODEL`).
- Embeddings: `text-embedding-004` → 768 dimensiones en `DocumentChunk.embedding`.
- Orquestación solo en `apps/api` (`POST /chat`); el browser no llama a Google.

## Cómo obtener la key (free)

1. Entrar en [Google AI Studio](https://aistudio.google.com/apikey).
2. Crear API key del proyecto free tier.
3. Añadir `GEMINI_API_KEY=...` en `.env` local y en `/opt/efruit/.env` del VPS.
4. Reindexar RAG: `pnpm db:rag-ingest` (o `POST /admin/rag/reindex`).

Sin key, el endpoint de chat responde error tipado de servicio no configurado (la tienda sigue operativa).

## Riesgos

- Cuotas free tier / rate limits de Google; mitigado con `createRateLimit` en `/chat` + `CHAT_TIMEOUT_MS`.
- Alucinaciones de precio/stock: mitigado con tools de lectura; RAG **no** indexa precio/stock.
- `DEMO_ADMIN_TOKEN` **no** eleva `/chat` (solo sesión ADMIN real).
- Tools admin redactan email y nunca envían `accessToken` al LLM.
- Historial del cliente se marca untrusted (prompt-injection hardening).
- Cambio de nombre de modelo por Google: override con `GEMINI_CHAT_MODEL`.
- Extensión `vector` requiere imagen `pgvector/pgvector:pg16`.

## Alternativa

Groq + Llama u otro free tier: sustituir el cliente en `apps/api/src/lib/gemini.ts` manteniendo tools/RAG.

## Rollback

1. Quitar `GEMINI_API_KEY` → chat deshabilitado, resto de la demo intacto.
2. Ocultar widget en web si hiciera falta (quitar `FruteroChat` del layout).
3. Migración `DocumentChunk` se puede dejar (no afecta Fase 1) o no reindexar.
