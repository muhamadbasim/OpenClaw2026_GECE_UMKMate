# Backend Source Reference - Dockerfile

Original source path: `apps/backend/Dockerfile`
Line count: 34
SHA-256: `e8df3107ab0478324cc35026d79539bc4505ae530454bd1be4247160b1495571`

Use this file as an exact source-shape reference when rebuilding the matching backend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````dockerfile
FROM oven/bun:1.2.15-alpine AS base
WORKDIR /app

FROM base AS deps
COPY bun.lock package.json tsconfig.json bunfig.toml ./
COPY apps/backend apps/backend
COPY apps/frontend apps/frontend
RUN bun install --frozen-lockfile --ignore-scripts \
	&& ln -s /app/node_modules /app/apps/backend/node_modules

FROM deps AS build
RUN cd apps/backend && DATABASE_URL=${DATABASE_URL:-postgresql://opencrm:$(head -c 18 /dev/urandom | base64 | tr -dc 'A-Za-z0-9')@localhost:5432/opencrm_db} bunx prisma generate
RUN bun run --filter backend build

FROM oven/bun:1.2.15-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/apps/backend/dist ./apps/backend/dist
COPY --from=build /app/apps/backend/prisma ./apps/backend/prisma
COPY apps/backend/prisma.config.ts ./apps/backend/prisma.config.ts
COPY apps/backend/package.json ./apps/backend/package.json
COPY package.json ./package.json

WORKDIR /app/apps/backend
EXPOSE 3010
EXPOSE 3011

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
	CMD wget -q -O- http://127.0.0.1:3010/health || exit 1

CMD ["bun", "run", "dist/index.js"]

````
