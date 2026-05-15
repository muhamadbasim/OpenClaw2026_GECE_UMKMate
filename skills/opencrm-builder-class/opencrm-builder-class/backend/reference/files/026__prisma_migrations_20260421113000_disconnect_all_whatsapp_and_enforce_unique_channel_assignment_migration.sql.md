# Backend Source Reference - prisma/migrations/20260421113000_disconnect_all_whatsapp_and_enforce_unique_channel_assignment/migration.sql

Original source path: `apps/backend/prisma/migrations/20260421113000_disconnect_all_whatsapp_and_enforce_unique_channel_assignment/migration.sql`
Line count: 21
SHA-256: `f00e09a80a7120d6e492da5609ad690d647c4855d0fd64cb3ecb6c2bb9b306ea`

Use this file as an exact source-shape reference when rebuilding the matching backend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````sql
UPDATE "whatsapp_channels"
SET
  "deleted_at" = NOW(),
  "is_active" = FALSE,
  "updated_at" = NOW()
WHERE "deleted_at" IS NULL;

UPDATE "inboxes"
SET
  "deleted_at" = NOW(),
  "updated_at" = NOW()
WHERE
  "channel_type" = 'whatsapp'
  AND "deleted_at" IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "ux_whatsapp_channels_active_phone_number_id"
ON "whatsapp_channels" ("phone_number_id")
WHERE
  "deleted_at" IS NULL
  AND "phone_number_id" IS NOT NULL;

````
