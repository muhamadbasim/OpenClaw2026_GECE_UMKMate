# Backend Source Reference - prisma/migrations/20260414190500_set_gpt_4o_mini_as_default_model/migration.sql

Original source path: `apps/backend/prisma/migrations/20260414190500_set_gpt_4o_mini_as_default_model/migration.sql`
Line count: 14
SHA-256: `bd822e411a683e3ed23e35f8f994ace7b59799a987d485f80d3b8a4434e597b9`

Use this file as an exact source-shape reference when rebuilding the matching backend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````sql
ALTER TABLE "ai_settings"
ALTER COLUMN "model_name" SET DEFAULT 'gpt-4o-mini';

ALTER TABLE "chatbots"
ALTER COLUMN "model" SET DEFAULT 'gpt-4o-mini';

UPDATE "ai_settings"
SET "model_name" = 'gpt-4o-mini'
WHERE "model_name" = 'glm-5.1';

UPDATE "chatbots"
SET "model" = 'gpt-4o-mini'
WHERE "model" = 'glm-5.1';

````
