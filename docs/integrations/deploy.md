# Integración: deploy demo

## Objetivo

Levantar una demo estable (storefront + API + Postgres) para portfolio o demos con clientes, sin pasarela real.

## Datos / superficies

| Pieza | Puerto local (compose) |
| --- | --- |
| Web | http://localhost:3000 |
| API | http://localhost:4000 |
| Postgres | localhost:5432 |

Variables críticas (ver `.env.example`): `DATABASE_URL`, `AUTH_SECRET`, `DEMO_ADMIN_TOKEN`, `NEXT_PUBLIC_API_URL`, `API_CORS_ORIGIN`.

Scaffolding en repo:

- `docker-compose.yml` — db + migrate/seed + api + web
- `apps/api/Dockerfile`, `apps/web/Dockerfile` (Next `standalone`)

## Uso local con Docker

```bash
docker compose up --build
```

El servicio `migrate` aplica Prisma migrations y el seed demo una vez; `api` y `web` dependen de ello.

## Demo pública

- URL: `https://marcosyergagomez.com/efruit`
- API: `https://marcosyergagomez.com/efruit/api`
- Compose: `deploy/docker-compose.prod.yml` en `/opt/efruit` (red `efruit_default`, Caddy ya existente).
- `NEXT_PUBLIC_BASE_PATH=/efruit` se fija en el build de la web.

## Hosting sugerido (manual)

- **Web:** Vercel / Netlify (Next.js) apuntando `NEXT_PUBLIC_API_URL` a la API pública.
- **API + Postgres:** Railway, Render o Fly.io (imagen API + managed Postgres).
- Alternativa todo-en-uno: desplegar el `docker-compose` en un VPS.

No hay URL pública automatizada en CI: el deploy requiere cuentas/credenciales del operador.

## Riesgos

- `AUTH_SECRET` / `DEMO_ADMIN_TOKEN` débiles en compose de demo — cambiar antes de exponer a Internet.
- Imágenes Unsplash dependen de red externa.
- Seed completo alarga el primer boot.
- CORS: `API_CORS_ORIGIN` debe coincidir con el origen de la web pública.
- Coste/cold start en free tiers.

## Rollback

- Bajar compose: `docker compose down` (añadir `-v` solo si se acepta perder datos locales).
- En PaaS: revertir release / apuntar DNS al entorno anterior.
- Quitar Dockerfiles/compose del repo si se abandona este camino de deploy.
