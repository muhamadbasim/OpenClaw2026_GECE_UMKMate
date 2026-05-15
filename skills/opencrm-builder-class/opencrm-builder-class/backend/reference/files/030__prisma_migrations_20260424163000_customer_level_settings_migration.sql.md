# Backend Source Reference - prisma/migrations/20260424163000_customer_level_settings/migration.sql

Original source path: `apps/backend/prisma/migrations/20260424163000_customer_level_settings/migration.sql`
Line count: 15
SHA-256: `f83e0e5920f1f1520e289abe02c92fb6662b77fe13647f7164e4bb4948cd22c9`

Use this file as an exact source-shape reference when rebuilding the matching backend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````sql
CREATE TABLE IF NOT EXISTS "customer_level_settings" (
    "id" uuid NOT NULL DEFAULT gen_random_uuid(),
    "app_id" uuid NOT NULL,
    "vip_chatbot_id" uuid,
    "premium_chatbot_id" uuid,
    "basic_chatbot_id" uuid,
    "created_at" timestamptz DEFAULT NOW(),
    "updated_at" timestamptz DEFAULT NOW(),
    CONSTRAINT "customer_level_settings_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "customer_level_settings_app_id_fkey" FOREIGN KEY ("app_id") REFERENCES "apps"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE UNIQUE INDEX IF NOT EXISTS "customer_level_settings_app_id_key" ON "customer_level_settings"("app_id");
CREATE INDEX IF NOT EXISTS "idx_customer_level_settings_app_id" ON "customer_level_settings"("app_id");

````
