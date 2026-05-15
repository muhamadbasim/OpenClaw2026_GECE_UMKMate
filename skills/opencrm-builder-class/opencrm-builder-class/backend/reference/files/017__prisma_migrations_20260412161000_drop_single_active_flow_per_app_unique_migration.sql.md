# Backend Source Reference - prisma/migrations/20260412161000_drop_single_active_flow_per_app_unique/migration.sql

Original source path: `apps/backend/prisma/migrations/20260412161000_drop_single_active_flow_per_app_unique/migration.sql`
Line count: 2
SHA-256: `bf0e46a1f19d2a14223594223e37dc3f87ade71608de643a7409224672c5ef90`

Use this file as an exact source-shape reference when rebuilding the matching backend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````sql
DROP INDEX IF EXISTS ux_automation_flows_single_active_per_app;

````
