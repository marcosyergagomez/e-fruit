# e-fruit

Demo de ecommerce de frutería para portfolio y demos con clientes.

Tienda online de ejemplo con catálogo de frutas, carrito y flujo de compra simulado. El dominio está modelado como plantilla reutilizable de e-commerce de productos frescos (venta por unidad y por peso, lotes con caducidad, import desde hoja de datos). En una fase posterior se añadirá un asistente LLM+RAG.

## Estado

Fase de foundations: guía de proyecto y reglas para agentes de coding listas. Scaffold de aplicación pendiente.

## Documentación

- [Guía de proyecto y plan por fases](docs/PROJECT.md)
- [AGENTS.md](AGENTS.md) — reglas globales
- [AGENTS.md backend](apps/api/AGENTS.md)
- [AGENTS.md frontend](apps/web/AGENTS.md)

## Arquitectura objetivo

```text
apps/web      → Next.js (storefront + admin)
apps/api      → API HTTP + domain services
packages/db   → Prisma + PostgreSQL
packages/shared → Zod / tipos compartidos
```

## Autor

[marcosyergagomez](https://github.com/marcosyergagomez)
