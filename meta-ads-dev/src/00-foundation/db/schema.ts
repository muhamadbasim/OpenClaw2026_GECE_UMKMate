/**
 * Drizzle schema — initial domain tables per TECHSTACK §Database domain tables awal.
 *
 * Snapshot tables persist Meta object state for read-heavy analytics (blueprint §Data strategy:
 * "snapshot over repeated live reads"). All write operations to providers MUST emit an
 * operation_audits row (blueprint Core Principle #4).
 */
import {
  pgTable,
  serial,
  text,
  timestamp,
  jsonb,
  bigint,
  integer,
  boolean,
  pgEnum,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

// ─── Enums ───────────────────────────────────────────────────────────────────

export const credentialStateEnum = pgEnum("credential_state", [
  "unknown",
  "valid",
  "invalid",
  "insufficient_permission",
  "insufficient_credit",
  "expired",
]);

export const providerEnum = pgEnum("provider", ["meta", "kie"]);

export const auditOutcomeEnum = pgEnum("audit_outcome", ["success", "failure", "partial"]);

export const kieTaskStateEnum = pgEnum("kie_task_state", [
  "queued",
  "running",
  "succeeded",
  "failed",
  "cancelled",
]);

export const assetTypeEnum = pgEnum("asset_type", ["image", "video", "other"]);

// ─── 1. meta_connections — token state per ad account ────────────────────────

export const metaConnections = pgTable(
  "meta_connections",
  {
    id: serial("id").primaryKey(),
    adAccountId: text("ad_account_id").notNull(),
    appId: text("app_id"),
    state: credentialStateEnum("state").notNull().default("unknown"),
    /** Reference only — never the secret itself. The token lives in env / secret store. */
    accessTokenRef: text("access_token_ref"),
    lastError: jsonb("last_error"),
    lastCheckedAt: timestamp("last_checked_at", { withTimezone: true }),
    invalidatedAt: timestamp("invalidated_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    adAccountUq: uniqueIndex("meta_connections_ad_account_uq").on(t.adAccountId),
  }),
);

// ─── 2. meta_request_logs — request/response Meta API (audit) ────────────────

export const metaRequestLogs = pgTable(
  "meta_request_logs",
  {
    id: serial("id").primaryKey(),
    correlationId: text("correlation_id").notNull(),
    method: text("method").notNull(),
    endpoint: text("endpoint").notNull(),
    requestSummary: jsonb("request_summary"),
    responseSummary: jsonb("response_summary"),
    httpStatus: integer("http_status"),
    durationMs: integer("duration_ms"),
    errorCode: integer("error_code"),
    errorSubcode: integer("error_subcode"),
    fbtraceId: text("fbtrace_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    correlationIdx: index("meta_request_logs_correlation_idx").on(t.correlationId),
    createdIdx: index("meta_request_logs_created_idx").on(t.createdAt),
  }),
);

// ─── 3. meta_campaign_snapshots ──────────────────────────────────────────────

export const metaCampaignSnapshots = pgTable(
  "meta_campaign_snapshots",
  {
    id: serial("id").primaryKey(),
    adAccountId: text("ad_account_id").notNull(),
    campaignId: text("campaign_id").notNull(),
    name: text("name"),
    objective: text("objective"),
    status: text("status"),
    effectiveStatus: text("effective_status"),
    dailyBudget: bigint("daily_budget", { mode: "number" }),
    lifetimeBudget: bigint("lifetime_budget", { mode: "number" }),
    raw: jsonb("raw"),
    syncedAt: timestamp("synced_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    campaignUq: uniqueIndex("meta_campaign_snapshots_campaign_uq").on(t.campaignId),
    accountIdx: index("meta_campaign_snapshots_account_idx").on(t.adAccountId),
  }),
);

// ─── 4. meta_adset_snapshots ─────────────────────────────────────────────────

export const metaAdsetSnapshots = pgTable(
  "meta_adset_snapshots",
  {
    id: serial("id").primaryKey(),
    adAccountId: text("ad_account_id").notNull(),
    campaignId: text("campaign_id").notNull(),
    adsetId: text("adset_id").notNull(),
    name: text("name"),
    status: text("status"),
    effectiveStatus: text("effective_status"),
    dailyBudget: bigint("daily_budget", { mode: "number" }),
    lifetimeBudget: bigint("lifetime_budget", { mode: "number" }),
    optimizationGoal: text("optimization_goal"),
    billingEvent: text("billing_event"),
    raw: jsonb("raw"),
    syncedAt: timestamp("synced_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    adsetUq: uniqueIndex("meta_adset_snapshots_adset_uq").on(t.adsetId),
    campaignIdx: index("meta_adset_snapshots_campaign_idx").on(t.campaignId),
  }),
);

// ─── 5. meta_ad_snapshots ────────────────────────────────────────────────────

export const metaAdSnapshots = pgTable(
  "meta_ad_snapshots",
  {
    id: serial("id").primaryKey(),
    adAccountId: text("ad_account_id").notNull(),
    campaignId: text("campaign_id").notNull(),
    adsetId: text("adset_id").notNull(),
    adId: text("ad_id").notNull(),
    name: text("name"),
    status: text("status"),
    effectiveStatus: text("effective_status"),
    creativeId: text("creative_id"),
    raw: jsonb("raw"),
    syncedAt: timestamp("synced_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    adUq: uniqueIndex("meta_ad_snapshots_ad_uq").on(t.adId),
    adsetIdx: index("meta_ad_snapshots_adset_idx").on(t.adsetId),
  }),
);

// ─── 6. meta_insight_snapshots ───────────────────────────────────────────────

export const metaInsightSnapshots = pgTable(
  "meta_insight_snapshots",
  {
    id: serial("id").primaryKey(),
    objectId: text("object_id").notNull(),
    objectLevel: text("object_level").notNull(), // 'campaign' | 'adset' | 'ad'
    dateStart: text("date_start").notNull(),
    dateStop: text("date_stop").notNull(),
    impressions: bigint("impressions", { mode: "number" }),
    clicks: bigint("clicks", { mode: "number" }),
    spend: text("spend"), // string to preserve currency precision
    reach: bigint("reach", { mode: "number" }),
    actions: jsonb("actions"),
    raw: jsonb("raw"),
    syncedAt: timestamp("synced_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    objectRangeUq: uniqueIndex("meta_insight_snapshots_object_range_uq").on(
      t.objectId,
      t.objectLevel,
      t.dateStart,
      t.dateStop,
    ),
    objectIdx: index("meta_insight_snapshots_object_idx").on(t.objectId),
  }),
);

// ─── 7. meta_rule_snapshots ──────────────────────────────────────────────────

export const metaRuleSnapshots = pgTable(
  "meta_rule_snapshots",
  {
    id: serial("id").primaryKey(),
    adAccountId: text("ad_account_id").notNull(),
    ruleId: text("rule_id").notNull(),
    name: text("name"),
    status: text("status"),
    evaluationSpec: jsonb("evaluation_spec"),
    executionSpec: jsonb("execution_spec"),
    raw: jsonb("raw"),
    syncedAt: timestamp("synced_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    ruleUq: uniqueIndex("meta_rule_snapshots_rule_uq").on(t.ruleId),
  }),
);

// ─── 8. kie_tasks — image generation task tracker ────────────────────────────

export const kieTasks = pgTable(
  "kie_tasks",
  {
    id: serial("id").primaryKey(),
    correlationId: text("correlation_id").notNull(),
    externalTaskId: text("external_task_id"),
    state: kieTaskStateEnum("state").notNull().default("queued"),
    prompt: text("prompt"),
    inputs: jsonb("inputs"),
    outputs: jsonb("outputs"),
    callbackUrl: text("callback_url"),
    lastError: jsonb("last_error"),
    submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => ({
    correlationUq: uniqueIndex("kie_tasks_correlation_uq").on(t.correlationId),
    externalIdx: index("kie_tasks_external_idx").on(t.externalTaskId),
    stateIdx: index("kie_tasks_state_idx").on(t.state),
  }),
);

// ─── 9. content_assets — image/video registry ────────────────────────────────

export const contentAssets = pgTable(
  "content_assets",
  {
    id: serial("id").primaryKey(),
    type: assetTypeEnum("type").notNull(),
    sourceUrl: text("source_url"),
    storedPath: text("stored_path"),
    mimeType: text("mime_type"),
    sizeBytes: bigint("size_bytes", { mode: "number" }),
    width: integer("width"),
    height: integer("height"),
    durationSec: integer("duration_sec"),
    /** KIE outputs expire — track when the source URL becomes inaccessible. */
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    sourceTaskId: integer("source_task_id"),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    typeIdx: index("content_assets_type_idx").on(t.type),
    expiresIdx: index("content_assets_expires_idx").on(t.expiresAt),
  }),
);

// ─── 10. copy_variants — versioned copy ──────────────────────────────────────

export const copyVariants = pgTable(
  "copy_variants",
  {
    id: serial("id").primaryKey(),
    briefId: text("brief_id").notNull(),
    version: integer("version").notNull().default(1),
    headline: text("headline"),
    primaryText: text("primary_text"),
    description: text("description"),
    callToAction: text("call_to_action"),
    rubricScores: jsonb("rubric_scores"),
    locale: text("locale").default("id"),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    briefVersionUq: uniqueIndex("copy_variants_brief_version_uq").on(t.briefId, t.version),
  }),
);

// ─── 11. operation_audits — generic write audit ──────────────────────────────

export const operationAudits = pgTable(
  "operation_audits",
  {
    id: serial("id").primaryKey(),
    correlationId: text("correlation_id").notNull(),
    actor: text("actor").notNull(), // 'system' | 'operator:<id>' | 'worker:<job>'
    provider: providerEnum("provider"),
    action: text("action").notNull(),
    objectType: text("object_type"),
    objectId: text("object_id"),
    reason: text("reason"),
    diff: jsonb("diff"),
    outcome: auditOutcomeEnum("outcome").notNull(),
    error: jsonb("error"),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    correlationIdx: index("operation_audits_correlation_idx").on(t.correlationId),
    actionIdx: index("operation_audits_action_idx").on(t.action),
    createdIdx: index("operation_audits_created_idx").on(t.createdAt),
  }),
);

// ─── 12. sync_cursors — sync state per resource ──────────────────────────────

export const syncCursors = pgTable(
  "sync_cursors",
  {
    id: serial("id").primaryKey(),
    resource: text("resource").notNull(), // 'campaigns' | 'adsets' | 'ads' | 'insights:<level>'
    scopeId: text("scope_id").notNull(), // ad account id, campaign id, etc.
    cursor: text("cursor"),
    lastSyncedAt: timestamp("last_synced_at", { withTimezone: true }),
    nextRunAt: timestamp("next_run_at", { withTimezone: true }),
    inFlight: boolean("in_flight").notNull().default(false),
    metadata: jsonb("metadata"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    resourceScopeUq: uniqueIndex("sync_cursors_resource_scope_uq").on(t.resource, t.scopeId),
  }),
);


// ─── 13. rule_drafts — internal automated rule lifecycle ─────────────────────

export const ruleStateEnum = pgEnum("rule_state", [
  "draft",
  "active",
  "paused",
  "archived",
]);

export const ruleDrafts = pgTable(
  "rule_drafts",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    description: text("description"),
    state: ruleStateEnum("state").notNull().default("draft"),
    /** Logical condition tree, kept as JSON for readability + audit. */
    evaluationSpec: jsonb("evaluation_spec").notNull(),
    /** Action to take when conditions are met. */
    executionSpec: jsonb("execution_spec").notNull(),
    /** Optional id of the matching meta_rule_snapshots row once published. */
    metaRuleId: text("meta_rule_id"),
    version: integer("version").notNull().default(1),
    createdBy: text("created_by"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    nameIdx: index("rule_drafts_name_idx").on(t.name),
    stateIdx: index("rule_drafts_state_idx").on(t.state),
  }),
);

// ─── 14. audiences — custom + lookalike audience cache ───────────────────────

export const audienceTypeEnum = pgEnum("audience_type", ["custom", "lookalike"]);

export const audiences = pgTable(
  "audiences",
  {
    id: serial("id").primaryKey(),
    adAccountId: text("ad_account_id").notNull(),
    audienceId: text("audience_id").notNull(),
    type: audienceTypeEnum("type").notNull(),
    name: text("name"),
    description: text("description"),
    subtype: text("subtype"),
    approximateCount: bigint("approximate_count", { mode: "number" }),
    retentionDays: integer("retention_days"),
    deletionStatus: text("deletion_status"),
    raw: jsonb("raw"),
    syncedAt: timestamp("synced_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    audienceUq: uniqueIndex("audiences_audience_uq").on(t.audienceId),
    typeIdx: index("audiences_type_idx").on(t.type),
  }),
);

// ─── 15. briefs — copywriting briefs (one brief = many copy_variants) ────────

export const briefs = pgTable(
  "briefs",
  {
    id: text("id").primaryKey(), // operator-friendly slug
    productName: text("product_name").notNull(),
    audience: text("audience").notNull(),
    valueProps: jsonb("value_props").notNull(), // string[]
    tone: text("tone").default("conversational"),
    locale: text("locale").default("id"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    productIdx: index("briefs_product_idx").on(t.productName),
  }),
);

// ─── 16. video_tasks — provider-agnostic video generation lifecycle ──────────

export const videoProviderEnum = pgEnum("video_provider", ["kie", "stub"]);
export const videoTaskStateEnum = pgEnum("video_task_state", [
  "queued",
  "running",
  "succeeded",
  "failed",
  "cancelled",
]);

export const videoTasks = pgTable(
  "video_tasks",
  {
    id: serial("id").primaryKey(),
    correlationId: text("correlation_id").notNull(),
    provider: videoProviderEnum("provider").notNull().default("stub"),
    externalTaskId: text("external_task_id"),
    state: videoTaskStateEnum("state").notNull().default("queued"),
    prompt: text("prompt"),
    inputs: jsonb("inputs"),
    outputs: jsonb("outputs"),
    lastError: jsonb("last_error"),
    submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => ({
    correlationUq: uniqueIndex("video_tasks_correlation_uq").on(t.correlationId),
    stateIdx: index("video_tasks_state_idx").on(t.state),
  }),
);
