# Backend Source Reference - prisma/migrations/20260506162000_set_byok_default_for_ai_settings/migration.sql

Original source path: `apps/backend/prisma/migrations/20260506162000_set_byok_default_for_ai_settings/migration.sql`
Line count: 3
SHA-256: `8f4b46eae58dd061df13965e524b91403e611ae9deb0e13de187619a12d5b949`

Use this file as an exact source-shape reference when rebuilding the matching backend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````sql
ALTER TABLE "ai_settings"
ALTER COLUMN "use_platform_credentials" SET DEFAULT false;

````
