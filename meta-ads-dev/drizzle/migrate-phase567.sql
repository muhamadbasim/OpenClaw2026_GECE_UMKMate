-- Phase 5/6/7/8 incremental migration — only new types/tables.
DO $$ BEGIN
  CREATE TYPE "public"."rule_state" AS ENUM('draft', 'active', 'paused', 'archived');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE "public"."audience_type" AS ENUM('custom', 'lookalike');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE "public"."video_provider" AS ENUM('kie', 'stub');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE "public"."video_task_state" AS ENUM('queued', 'running', 'succeeded', 'failed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN null; END $$;

CREATE TABLE IF NOT EXISTS "rule_drafts" (
  "id" serial PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "description" text,
  "state" "rule_state" DEFAULT 'draft' NOT NULL,
  "evaluation_spec" jsonb NOT NULL,
  "execution_spec" jsonb NOT NULL,
  "meta_rule_id" text,
  "version" integer DEFAULT 1 NOT NULL,
  "created_by" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "rule_drafts_name_idx" ON "rule_drafts" ("name");
CREATE INDEX IF NOT EXISTS "rule_drafts_state_idx" ON "rule_drafts" ("state");

CREATE TABLE IF NOT EXISTS "audiences" (
  "id" serial PRIMARY KEY NOT NULL,
  "ad_account_id" text NOT NULL,
  "audience_id" text NOT NULL,
  "type" "audience_type" NOT NULL,
  "name" text,
  "description" text,
  "subtype" text,
  "approximate_count" bigint,
  "retention_days" integer,
  "deletion_status" text,
  "raw" jsonb,
  "synced_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "audiences_audience_uq" ON "audiences" ("audience_id");
CREATE INDEX IF NOT EXISTS "audiences_type_idx" ON "audiences" ("type");

CREATE TABLE IF NOT EXISTS "briefs" (
  "id" text PRIMARY KEY NOT NULL,
  "product_name" text NOT NULL,
  "audience" text NOT NULL,
  "value_props" jsonb NOT NULL,
  "tone" text DEFAULT 'conversational',
  "locale" text DEFAULT 'id',
  "notes" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "briefs_product_idx" ON "briefs" ("product_name");

CREATE TABLE IF NOT EXISTS "video_tasks" (
  "id" serial PRIMARY KEY NOT NULL,
  "correlation_id" text NOT NULL,
  "provider" "video_provider" DEFAULT 'stub' NOT NULL,
  "external_task_id" text,
  "state" "video_task_state" DEFAULT 'queued' NOT NULL,
  "prompt" text,
  "inputs" jsonb,
  "outputs" jsonb,
  "last_error" jsonb,
  "submitted_at" timestamp with time zone DEFAULT now() NOT NULL,
  "completed_at" timestamp with time zone
);

CREATE UNIQUE INDEX IF NOT EXISTS "video_tasks_correlation_uq" ON "video_tasks" ("correlation_id");
CREATE INDEX IF NOT EXISTS "video_tasks_state_idx" ON "video_tasks" ("state");
