# Backend Source Reference - prisma/migrations/20260412173500_restore_single_active_flow_per_app_unique/migration.sql

Original source path: `apps/backend/prisma/migrations/20260412173500_restore_single_active_flow_per_app_unique/migration.sql`
Line count: 4
SHA-256: `977f99e065a36ee269fe421d487eb92ce7839fe18bd0867c53b98f415446da1f`

Use this file as an exact source-shape reference when rebuilding the matching backend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````sql
CREATE UNIQUE INDEX IF NOT EXISTS ux_automation_flows_single_active_per_app
ON automation_flows (app_id)
WHERE active IS TRUE;

````
