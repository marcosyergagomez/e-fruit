# AGENTS.md — e-fruit

## Propósito

E-commerce plantilla (demo frutería) + futuro asistente LLM+RAG.
Prioridad: código de nivel senior, demo estable, dominio reutilizable.

## Stack

- `apps/web`: Next.js App Router, TypeScript, Tailwind
- `apps/api`: API TypeScript (Hono/Fastify), capa domain/services/repos
- `packages/db`: Prisma + PostgreSQL
- `packages/shared`: Zod schemas, tipos, enums de dominio

## Comandos (objetivo)

```text
pnpm dev | pnpm build | pnpm lint | pnpm test | pnpm db:migrate | pnpm db:seed
```

## Mapa

- UI y rutas storefront/admin → `apps/web`
- HTTP, auth server-side, reglas de negocio → `apps/api`
- Schema/migraciones → `packages/db`
- Contratos compartidos → `packages/shared`
- Guía de fases → `docs/PROJECT.md`
- Análisis de integraciones → `docs/integrations/`

## Reglas globales

1. TypeScript strict; no `any` sin justificación en comentario.
2. Validar inputs en el borde (Zod). Dominio puro sin framework.
3. SOLID/DRY/SRP: preferir funciones pequeñas y módulos por capacidad.
4. No hardcodear “fruta” en el core: usar Product/Category genéricos; demo en seed.
5. Soportar `saleMode` `UNIT` y `WEIGHT` en cualquier feature de catálogo/cesta/pedido.
6. Stock vendible y lotes con caducidad: descontar FIFO; no vender stock reservado.
7. Pago solo simulado en Fase 1; no integrar Stripe/PayPal sin pedido explícito.
8. Un rol admin; compradores `CUSTOMER` o guest checkout.
9. Catálogo: import desde hoja (CSV/XLSX) como vía primaria de carga masiva.
10. Cada integración nueva: añadir `docs/integrations/<name>.md` (objetivo, datos, riesgos, rollback).
11. No commitear `.env` ni secretos; actualizar `.env.example`.
12. Tests en lógica de precios, stock, import y checkout; E2E en compra feliz.
13. Cambios mínimos y enfocados; no refactors oportunistas.
14. Documentación de producto en español; identificadores y código en inglés.

## Boundaries

**Always:** leer código/docs; correr lint/test; editar dentro de `apps/*` y `packages/*`.

**Ask first:** dependencias nuevas, cambios de schema Prisma, deploy, auth providers.

**Never:** pasarela de pago real sin requisito; borrar migraciones aplicadas; exponer secrets; inventar APIs externas.

## Fase 2 — El Frutero (implementado)

Agente chat LLM+RAG solo lectura sobre precios/stock/entrega (+ pedidos propios / admin);
tools → services API; sin mutar pedidos/stock desde el LLM. Orquestación en `apps/api`
(`POST /chat`); widget en web. Ver `docs/integrations/gemini.md`.

## Nested AGENTS

- [`apps/api/AGENTS.md`](apps/api/AGENTS.md) — backend
- [`apps/web/AGENTS.md`](apps/web/AGENTS.md) — frontend

En conflicto, gana el AGENTS más específico del área tocada.
