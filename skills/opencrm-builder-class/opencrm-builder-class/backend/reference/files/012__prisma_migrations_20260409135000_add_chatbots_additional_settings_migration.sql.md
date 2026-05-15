# Backend Source Reference - prisma/migrations/20260409135000_add_chatbots_additional_settings/migration.sql

Original source path: `apps/backend/prisma/migrations/20260409135000_add_chatbots_additional_settings/migration.sql`
Line count: 4
SHA-256: `ccb80610c73b1a5c4a6925e6f7e481dde7645d78587c0229022e7da192f8a7f4`

Use this file as an exact source-shape reference when rebuilding the matching backend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````sql
ALTER TABLE "chatbots"
ADD COLUMN IF NOT EXISTS "watcher_enabled" BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS "session_only_memory" BOOLEAN DEFAULT false;

````
