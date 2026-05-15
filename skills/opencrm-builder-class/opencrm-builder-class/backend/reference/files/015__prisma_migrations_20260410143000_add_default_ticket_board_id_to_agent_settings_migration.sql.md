# Backend Source Reference - prisma/migrations/20260410143000_add_default_ticket_board_id_to_agent_settings/migration.sql

Original source path: `apps/backend/prisma/migrations/20260410143000_add_default_ticket_board_id_to_agent_settings/migration.sql`
Line count: 3
SHA-256: `c411aca80615dfe471fc995cf41ed38cf62fe6aeb4d21b9aec90b7dcf88d8936`

Use this file as an exact source-shape reference when rebuilding the matching backend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````sql
ALTER TABLE "agent_settings"
ADD COLUMN IF NOT EXISTS "default_ticket_board_id" UUID;

````
