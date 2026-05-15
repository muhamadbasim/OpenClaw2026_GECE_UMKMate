# Backend Source Reference - prisma/migrations/20260412190000_set_glm_5_1_as_default_model/migration.sql

Original source path: `apps/backend/prisma/migrations/20260412190000_set_glm_5_1_as_default_model/migration.sql`
Line count: 14
SHA-256: `82498308e00f653a49b29c59392c5c8879bf799958ffac21b97f0a963b47f88f`

Use this file as an exact source-shape reference when rebuilding the matching backend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````sql
ALTER TABLE "ai_settings"
ALTER COLUMN "model_name" SET DEFAULT 'glm-5.1';

ALTER TABLE "chatbots"
ALTER COLUMN "model" SET DEFAULT 'glm-5.1';

UPDATE "ai_settings"
SET "model_name" = 'glm-5.1'
WHERE "model_name" = 'gpt-4o-mini';

UPDATE "chatbots"
SET "model" = 'glm-5.1'
WHERE "model" = 'gpt-4o-mini';

````
