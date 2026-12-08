# syntax=docker/dockerfile:1
FROM node:22-bookworm-slim AS base
RUN corepack enable && corepack prepare pnpm@9.0.0 --activate
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/db/package.json packages/db/
COPY apps/api/package.json apps/api/
RUN pnpm install --frozen-lockfile --filter @e-fruit/api...

FROM deps AS build
COPY packages/shared packages/shared
COPY packages/db packages/db
COPY apps/api apps/api
RUN pnpm --filter @e-fruit/shared build \
  && pnpm --filter @e-fruit/db generate \
  && pnpm --filter @e-fruit/db build \
  && pnpm --filter @e-fruit/api build

FROM build AS migrate
CMD ["sh", "-c", "pnpm --filter @e-fruit/db exec prisma migrate deploy && pnpm --filter @e-fruit/db seed"]

FROM node:22-bookworm-slim AS runner
RUN corepack enable && corepack prepare pnpm@9.0.0 --activate
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app /app
EXPOSE 4000
CMD ["pnpm", "--filter", "@e-fruit/api", "start"]
