# Backend Source Reference - prisma/migrations/20260421091500_commerce_product_images/migration.sql

Original source path: `apps/backend/prisma/migrations/20260421091500_commerce_product_images/migration.sql`
Line count: 6
SHA-256: `551bbc3507fbda95c6053d60f15cd922484fa5334da17148cd365a6375c33c98`

Use this file as an exact source-shape reference when rebuilding the matching backend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````sql
ALTER TABLE "products"
  ADD COLUMN IF NOT EXISTS "image_url" text;

ALTER TABLE "product_variants"
  ADD COLUMN IF NOT EXISTS "image_url" text;

````
