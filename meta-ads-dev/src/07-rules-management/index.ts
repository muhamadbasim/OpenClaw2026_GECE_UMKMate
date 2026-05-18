/**
 * Rules Management — Phase 7 (automated rule lifecycle).
 *
 * Per blueprint §Delivery phases #5 (logical order) and PRD §6H:
 *   - Add/edit/delete rule
 *   - Enable/disable rule
 *   - Persist drafts and snapshots
 *   - Surface rule logic in human-readable form
 *
 * The internal `rule_drafts` table stores the editable logic. `meta_rule_snapshots`
 * caches the corresponding live rule from Meta after publish.
 */
export * from "./schemas.js";
export * from "./service.js";
export * from "./readable.js";
