# Integración: PostgreSQL

## Objetivo

Persistencia principal del dominio (catálogo, lotes FIFO, cesta, pedidos, pagos simulados).
Prisma (`packages/db`) es la única capa de acceso; migraciones versionadas en `prisma/migrations`.

## Datos

- URL vía `DATABASE_URL` (ver `.env.example`).
- Schema público; enums de dominio alineados con `@e-fruit/shared`.
- Seed demo: usuarios, categorías, productos UNIT/WEIGHT y lotes con caducidad.
- CI: servicio `postgres:16` + `prisma migrate deploy` antes de tests de integración.

## Riesgos

- Migraciones aplicadas mal o fuera de orden rompen demos locales/CI.
- Credenciales en `.env` (no commitear); en CI se usan secretos efímeros del job.
- Stock/reservas dependen de transacciones; fallos parciales sin rollback dejan datos inconsistentes (mitigado con `$transaction` en checkout).
- Dependencia de versión: CI/local/prod usan `pgvector/pgvector:pg16` (Postgres 16 + extensión `vector` para RAG Fase 2); imagen `postgres:16` pura no incluye pgvector.

## Rollback

- Revertir migración no aplicada / corregir SQL en una migración nueva (nunca reescribir migraciones ya aplicadas en entornos compartidos).
- Restaurar dump o recrear DB local: `dropdb`/`createdb` + `pnpm db:migrate` + `pnpm db:seed`.
- En CI, cada job usa DB efímera; no hay estado que revertir entre runs.
