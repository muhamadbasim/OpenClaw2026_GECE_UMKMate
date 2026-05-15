# Backend Source Reference - prisma/migrations/20260409122500_drop_chatbots_usage_mode/migration.sql

Original source path: `apps/backend/prisma/migrations/20260409122500_drop_chatbots_usage_mode/migration.sql`
Line count: 3
SHA-256: `c5016eb5f1e0972c363db557480c1f47349fc3443223aef5ff8bfd229f3022bd`

Use this file as an exact source-shape reference when rebuilding the matching backend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````sql
ALTER TABLE "chatbots"
DROP COLUMN IF EXISTS "usage_mode";

````
