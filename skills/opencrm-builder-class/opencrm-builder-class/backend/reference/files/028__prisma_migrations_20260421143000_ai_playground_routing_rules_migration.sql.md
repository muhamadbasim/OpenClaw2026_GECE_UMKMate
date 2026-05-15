# Backend Source Reference - prisma/migrations/20260421143000_ai_playground_routing_rules/migration.sql

Original source path: `apps/backend/prisma/migrations/20260421143000_ai_playground_routing_rules/migration.sql`
Line count: 3
SHA-256: `150936b8c291cfd08fce7e2573d626d1050e4b4d1b9000a8a3700dd767625073`

Use this file as an exact source-shape reference when rebuilding the matching backend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````sql
ALTER TABLE "ai_playground_routing_strategies"
ADD COLUMN IF NOT EXISTS "routing_rules" jsonb NOT NULL DEFAULT '[]'::jsonb;

````
