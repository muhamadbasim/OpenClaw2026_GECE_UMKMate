CREATE TYPE "public"."asset_type" AS ENUM('image', 'video', 'other');--> statement-breakpoint
CREATE TYPE "public"."audience_type" AS ENUM('custom', 'lookalike');--> statement-breakpoint
CREATE TYPE "public"."audit_outcome" AS ENUM('success', 'failure', 'partial');--> statement-breakpoint
CREATE TYPE "public"."credential_state" AS ENUM('unknown', 'valid', 'invalid', 'insufficient_permission', 'insufficient_credit', 'expired');--> statement-breakpoint
CREATE TYPE "public"."kie_task_state" AS ENUM('queued', 'running', 'succeeded', 'failed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."provider" AS ENUM('meta', 'kie');--> statement-breakpoint
CREATE TYPE "public"."rule_state" AS ENUM('draft', 'active', 'paused', 'archived');--> statement-breakpoint
CREATE TYPE "public"."video_provider" AS ENUM('kie', 'stub');--> statement-breakpoint
CREATE TYPE "public"."video_task_state" AS ENUM('queued', 'running', 'succeeded', 'failed', 'cancelled');--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "content_assets" (
	"id" serial PRIMARY KEY NOT NULL,
	"type" "asset_type" NOT NULL,
	"source_url" text,
	"stored_path" text,
	"mime_type" text,
	"size_bytes" bigint,
	"width" integer,
	"height" integer,
	"duration_sec" integer,
	"expires_at" timestamp with time zone,
	"source_task_id" integer,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "copy_variants" (
	"id" serial PRIMARY KEY NOT NULL,
	"brief_id" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"headline" text,
	"primary_text" text,
	"description" text,
	"call_to_action" text,
	"rubric_scores" jsonb,
	"locale" text DEFAULT 'id',
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "kie_tasks" (
	"id" serial PRIMARY KEY NOT NULL,
	"correlation_id" text NOT NULL,
	"external_task_id" text,
	"state" "kie_task_state" DEFAULT 'queued' NOT NULL,
	"prompt" text,
	"inputs" jsonb,
	"outputs" jsonb,
	"callback_url" text,
	"last_error" jsonb,
	"submitted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "meta_ad_snapshots" (
	"id" serial PRIMARY KEY NOT NULL,
	"ad_account_id" text NOT NULL,
	"campaign_id" text NOT NULL,
	"adset_id" text NOT NULL,
	"ad_id" text NOT NULL,
	"name" text,
	"status" text,
	"effective_status" text,
	"creative_id" text,
	"raw" jsonb,
	"synced_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "meta_adset_snapshots" (
	"id" serial PRIMARY KEY NOT NULL,
	"ad_account_id" text NOT NULL,
	"campaign_id" text NOT NULL,
	"adset_id" text NOT NULL,
	"name" text,
	"status" text,
	"effective_status" text,
	"daily_budget" bigint,
	"lifetime_budget" bigint,
	"optimization_goal" text,
	"billing_event" text,
	"raw" jsonb,
	"synced_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "meta_campaign_snapshots" (
	"id" serial PRIMARY KEY NOT NULL,
	"ad_account_id" text NOT NULL,
	"campaign_id" text NOT NULL,
	"name" text,
	"objective" text,
	"status" text,
	"effective_status" text,
	"daily_budget" bigint,
	"lifetime_budget" bigint,
	"raw" jsonb,
	"synced_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "meta_connections" (
	"id" serial PRIMARY KEY NOT NULL,
	"ad_account_id" text NOT NULL,
	"app_id" text,
	"state" "credential_state" DEFAULT 'unknown' NOT NULL,
	"access_token_ref" text,
	"last_error" jsonb,
	"last_checked_at" timestamp with time zone,
	"invalidated_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "meta_insight_snapshots" (
	"id" serial PRIMARY KEY NOT NULL,
	"object_id" text NOT NULL,
	"object_level" text NOT NULL,
	"date_start" text NOT NULL,
	"date_stop" text NOT NULL,
	"impressions" bigint,
	"clicks" bigint,
	"spend" text,
	"reach" bigint,
	"actions" jsonb,
	"raw" jsonb,
	"synced_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "meta_request_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"correlation_id" text NOT NULL,
	"method" text NOT NULL,
	"endpoint" text NOT NULL,
	"request_summary" jsonb,
	"response_summary" jsonb,
	"http_status" integer,
	"duration_ms" integer,
	"error_code" integer,
	"error_subcode" integer,
	"fbtrace_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "meta_rule_snapshots" (
	"id" serial PRIMARY KEY NOT NULL,
	"ad_account_id" text NOT NULL,
	"rule_id" text NOT NULL,
	"name" text,
	"status" text,
	"evaluation_spec" jsonb,
	"execution_spec" jsonb,
	"raw" jsonb,
	"synced_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "operation_audits" (
	"id" serial PRIMARY KEY NOT NULL,
	"correlation_id" text NOT NULL,
	"actor" text NOT NULL,
	"provider" "provider",
	"action" text NOT NULL,
	"object_type" text,
	"object_id" text,
	"reason" text,
	"diff" jsonb,
	"outcome" "audit_outcome" NOT NULL,
	"error" jsonb,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "sync_cursors" (
	"id" serial PRIMARY KEY NOT NULL,
	"resource" text NOT NULL,
	"scope_id" text NOT NULL,
	"cursor" text,
	"last_synced_at" timestamp with time zone,
	"next_run_at" timestamp with time zone,
	"in_flight" boolean DEFAULT false NOT NULL,
	"metadata" jsonb,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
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
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "audiences_audience_uq" ON "audiences" USING btree ("audience_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "audiences_type_idx" ON "audiences" USING btree ("type");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "briefs_product_idx" ON "briefs" USING btree ("product_name");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "content_assets_type_idx" ON "content_assets" USING btree ("type");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "content_assets_expires_idx" ON "content_assets" USING btree ("expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "copy_variants_brief_version_uq" ON "copy_variants" USING btree ("brief_id","version");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "kie_tasks_correlation_uq" ON "kie_tasks" USING btree ("correlation_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "kie_tasks_external_idx" ON "kie_tasks" USING btree ("external_task_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "kie_tasks_state_idx" ON "kie_tasks" USING btree ("state");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "meta_ad_snapshots_ad_uq" ON "meta_ad_snapshots" USING btree ("ad_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "meta_ad_snapshots_adset_idx" ON "meta_ad_snapshots" USING btree ("adset_id");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "meta_adset_snapshots_adset_uq" ON "meta_adset_snapshots" USING btree ("adset_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "meta_adset_snapshots_campaign_idx" ON "meta_adset_snapshots" USING btree ("campaign_id");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "meta_campaign_snapshots_campaign_uq" ON "meta_campaign_snapshots" USING btree ("campaign_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "meta_campaign_snapshots_account_idx" ON "meta_campaign_snapshots" USING btree ("ad_account_id");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "meta_connections_ad_account_uq" ON "meta_connections" USING btree ("ad_account_id");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "meta_insight_snapshots_object_range_uq" ON "meta_insight_snapshots" USING btree ("object_id","object_level","date_start","date_stop");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "meta_insight_snapshots_object_idx" ON "meta_insight_snapshots" USING btree ("object_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "meta_request_logs_correlation_idx" ON "meta_request_logs" USING btree ("correlation_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "meta_request_logs_created_idx" ON "meta_request_logs" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "meta_rule_snapshots_rule_uq" ON "meta_rule_snapshots" USING btree ("rule_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "operation_audits_correlation_idx" ON "operation_audits" USING btree ("correlation_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "operation_audits_action_idx" ON "operation_audits" USING btree ("action");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "operation_audits_created_idx" ON "operation_audits" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "rule_drafts_name_idx" ON "rule_drafts" USING btree ("name");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "rule_drafts_state_idx" ON "rule_drafts" USING btree ("state");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "sync_cursors_resource_scope_uq" ON "sync_cursors" USING btree ("resource","scope_id");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "video_tasks_correlation_uq" ON "video_tasks" USING btree ("correlation_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "video_tasks_state_idx" ON "video_tasks" USING btree ("state");