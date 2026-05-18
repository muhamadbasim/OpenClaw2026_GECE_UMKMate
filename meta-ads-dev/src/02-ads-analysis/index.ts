/**
 * Ads Analysis module — Phase 2 (read-only insights + decision support).
 *
 * Per blueprint §Delivery phases #2 and PRD §6C:
 *   - Pull insights by object + time range
 *   - Produce summary, top/bottom performers, action recommendations
 *   - Support simple compare-window
 *
 * Strategy: snapshot-first reads. We always upsert into `meta_insight_snapshots`
 * before computing analysis output, so subsequent calls can serve from the
 * snapshot table without hitting Meta.
 */
export * from "./schemas.js";
export * from "./service.js";
export * from "./summary.js";
