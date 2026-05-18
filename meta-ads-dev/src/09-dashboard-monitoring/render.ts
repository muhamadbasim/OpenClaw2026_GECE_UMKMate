/**
 * Server-rendered HTML pages. Mobile-friendly (per blueprint Dashboard expansion notes),
 * no client framework — keeps server lean and pages instant.
 */
import type { DashboardSummary } from "./summary.js";

const STYLES = `
<style>
  :root { color-scheme: light dark; --fg: #111; --muted: #777; --border: #e2e2e2; --accent: #0066ff; --bg: #fafafa; }
  @media (prefers-color-scheme: dark) {
    :root { --fg: #f5f5f5; --muted: #aaa; --border: #2a2a2a; --accent: #4c9eff; --bg: #0e0f10; }
  }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 0; color: var(--fg); background: var(--bg); }
  header { padding: 14px 20px; border-bottom: 1px solid var(--border); display: flex; gap: 24px; align-items: center; flex-wrap: wrap; position: sticky; top: 0; background: var(--bg); }
  header h1 { font-size: 16px; margin: 0; font-weight: 600; }
  header nav { display: flex; gap: 16px; flex-wrap: wrap; }
  header nav a { color: var(--fg); text-decoration: none; font-size: 14px; padding: 4px 8px; border-radius: 4px; }
  header nav a.active, header nav a:hover { background: rgba(0,0,0,0.06); }
  main { padding: 20px; max-width: 1100px; margin: 0 auto; }
  h2 { font-size: 18px; margin: 24px 0 12px 0; }
  .grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); }
  .card { border: 1px solid var(--border); padding: 14px; border-radius: 8px; }
  .card .label { color: var(--muted); font-size: 12px; text-transform: uppercase; letter-spacing: 0.4px; }
  .card .value { font-size: 24px; font-weight: 600; margin-top: 4px; }
  .card .sub { color: var(--muted); font-size: 13px; margin-top: 6px; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th, td { padding: 8px 10px; text-align: left; border-bottom: 1px solid var(--border); }
  th { color: var(--muted); font-weight: 500; font-size: 12px; text-transform: uppercase; }
  .pill { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 12px; }
  .pill.ok { background: #d1f0d4; color: #185c1d; }
  .pill.warn { background: #fff1c2; color: #6b4f00; }
  .pill.fail { background: #f7c8c8; color: #761818; }
  .pill.muted { background: #e2e2e2; color: #555; }
  pre { background: rgba(0,0,0,0.04); padding: 12px; border-radius: 6px; overflow-x: auto; font-size: 12px; }
  @media (max-width: 640px) { .grid { grid-template-columns: 1fr 1fr; } header h1 { width: 100%; } }
</style>
`;

const NAV_ITEMS: { path: string; label: string }[] = [
  { path: "/dashboard", label: "Overview" },
  { path: "/dashboard/campaigns", label: "Campaigns" },
  { path: "/dashboard/rules", label: "Rules" },
  { path: "/dashboard/assets", label: "Creatives" },
  { path: "/dashboard/audit", label: "Audit" },
  { path: "/dashboard/settings", label: "Settings" },
];

function escapeHtml(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function shell(currentPath: string, content: string): string {
  const nav = NAV_ITEMS.map(
    (n) =>
      `<a href="${n.path}" ${currentPath.startsWith(n.path) && n.path !== "/dashboard" ? 'class="active"' : currentPath === "/dashboard" && n.path === "/dashboard" ? 'class="active"' : ""}>${n.label}</a>`,
  ).join("");
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Meta Ads Dev</title>
${STYLES}
</head>
<body>
<header>
  <h1>Meta Ads Dev</h1>
  <nav>${nav}</nav>
</header>
<main>${content}</main>
</body>
</html>`;
}

export function renderOverview(s: DashboardSummary): string {
  const credPill = (n: number, kind: "ok" | "warn" | "fail" | "muted") =>
    `<span class="pill ${kind}">${n}</span>`;
  return shell(
    "/dashboard",
    `
    <h2>Overview</h2>
    <p style="color:var(--muted);font-size:13px;margin-top:-4px">Generated ${escapeHtml(s.generatedAt)}</p>
    <div class="grid">
      <div class="card"><div class="label">Connections</div><div class="value">${s.foundation.metaConnections.total}</div>
        <div class="sub">${credPill(s.foundation.metaConnections.valid, "ok")} valid · ${credPill(s.foundation.metaConnections.invalid, "fail")} invalid</div></div>
      <div class="card"><div class="label">Campaigns</div><div class="value">${s.campaigns.campaigns}</div>
        <div class="sub">${s.campaigns.adsets} ad sets · ${s.campaigns.ads} ads</div></div>
      <div class="card"><div class="label">Rules</div><div class="value">${s.rules.drafts}</div>
        <div class="sub">${s.rules.active} active</div></div>
      <div class="card"><div class="label">Creative Assets</div><div class="value">${s.assets.total}</div>
        <div class="sub">${s.assets.images} images · ${s.assets.videos} videos</div></div>
      <div class="card"><div class="label">KIE Tasks</div><div class="value">${s.tasks.kieRunning}</div>
        <div class="sub">${s.tasks.kieFailed} failed</div></div>
      <div class="card"><div class="label">Video Tasks</div><div class="value">${s.tasks.videoRunning}</div>
        <div class="sub">${s.tasks.videoFailed} failed</div></div>
      <div class="card"><div class="label">Copy Variants</div><div class="value">${s.copy.variants}</div></div>
      <div class="card"><div class="label">Audit (24h)</div><div class="value">${s.audit.last24h}</div>
        <div class="sub">${s.audit.failures24h} failures</div></div>
    </div>
  `,
  );
}

export interface CampaignRow {
  campaignId: string;
  name: string | null;
  status: string | null;
  effectiveStatus: string | null;
  dailyBudget: number | null;
  lifetimeBudget: number | null;
}

export function renderCampaigns(rows: CampaignRow[]): string {
  if (rows.length === 0) {
    return shell(
      "/dashboard/campaigns",
      `<h2>Campaigns</h2><p>Belum ada snapshot. Jalankan POST <code>/api/v1/campaigns/sync</code> untuk fetch dari Meta.</p>`,
    );
  }
  const body = rows
    .map(
      (r) => `<tr>
        <td>${escapeHtml(r.campaignId)}</td>
        <td>${escapeHtml(r.name ?? "-")}</td>
        <td><span class="pill ${r.status === "ACTIVE" ? "ok" : "muted"}">${escapeHtml(r.status ?? "-")}</span></td>
        <td>${escapeHtml(r.effectiveStatus ?? "-")}</td>
        <td>${r.dailyBudget ? r.dailyBudget.toLocaleString("id-ID") : "-"}</td>
        <td>${r.lifetimeBudget ? r.lifetimeBudget.toLocaleString("id-ID") : "-"}</td>
      </tr>`,
    )
    .join("");
  return shell(
    "/dashboard/campaigns",
    `<h2>Campaigns (${rows.length})</h2>
    <table>
      <thead><tr><th>ID</th><th>Name</th><th>Status</th><th>Effective</th><th>Daily</th><th>Lifetime</th></tr></thead>
      <tbody>${body}</tbody>
    </table>`,
  );
}

export interface RuleRow {
  id: number;
  name: string;
  state: string;
  readable: string;
  version: number;
}

export function renderRules(rows: RuleRow[]): string {
  if (rows.length === 0) {
    return shell(
      "/dashboard/rules",
      `<h2>Rules</h2><p>Belum ada rule. POST ke <code>/api/v1/rules</code> untuk membuat draft.</p>`,
    );
  }
  const body = rows
    .map(
      (r) => `<tr>
        <td>${r.id}</td>
        <td>${escapeHtml(r.name)}</td>
        <td><span class="pill ${r.state === "active" ? "ok" : r.state === "draft" ? "warn" : "muted"}">${escapeHtml(r.state)}</span></td>
        <td>${escapeHtml(r.readable)}</td>
        <td>v${r.version}</td>
      </tr>`,
    )
    .join("");
  return shell(
    "/dashboard/rules",
    `<h2>Rules (${rows.length})</h2>
    <table>
      <thead><tr><th>ID</th><th>Name</th><th>State</th><th>Logic</th><th>Version</th></tr></thead>
      <tbody>${body}</tbody>
    </table>`,
  );
}

export interface AssetRow {
  id: number;
  type: string;
  sourceUrl: string | null;
  createdAt: Date;
  expiresAt: Date | null;
}

export function renderAssets(rows: AssetRow[]): string {
  if (rows.length === 0) {
    return shell(
      "/dashboard/assets",
      `<h2>Creative Library</h2><p>Belum ada asset. Submit task via <code>/api/v1/kie/tasks</code> atau <code>/api/v1/video/tasks</code>.</p>`,
    );
  }
  const body = rows
    .map(
      (r) => `<tr>
        <td>${r.id}</td>
        <td><span class="pill ${r.type === "image" ? "ok" : "warn"}">${escapeHtml(r.type)}</span></td>
        <td>${r.sourceUrl ? `<a href="${escapeHtml(r.sourceUrl)}" target="_blank" rel="noopener">link</a>` : "-"}</td>
        <td>${r.createdAt.toISOString()}</td>
        <td>${r.expiresAt ? r.expiresAt.toISOString() : "-"}</td>
      </tr>`,
    )
    .join("");
  return shell(
    "/dashboard/assets",
    `<h2>Creative Library (${rows.length})</h2>
    <table>
      <thead><tr><th>ID</th><th>Type</th><th>Source</th><th>Created</th><th>Expires</th></tr></thead>
      <tbody>${body}</tbody>
    </table>`,
  );
}

export interface AuditRow {
  id: number;
  actor: string;
  action: string;
  objectId: string | null;
  outcome: string;
  createdAt: Date;
  reason: string | null;
}

export function renderAudit(rows: AuditRow[]): string {
  if (rows.length === 0) {
    return shell(
      "/dashboard/audit",
      `<h2>Audit Log</h2><p>Belum ada audit entry.</p>`,
    );
  }
  const body = rows
    .map(
      (r) => `<tr>
        <td>${r.id}</td>
        <td>${escapeHtml(r.actor)}</td>
        <td>${escapeHtml(r.action)}</td>
        <td>${escapeHtml(r.objectId ?? "-")}</td>
        <td><span class="pill ${r.outcome === "success" ? "ok" : r.outcome === "partial" ? "warn" : "fail"}">${escapeHtml(r.outcome)}</span></td>
        <td>${escapeHtml(r.reason ?? "-")}</td>
        <td>${r.createdAt.toISOString()}</td>
      </tr>`,
    )
    .join("");
  return shell(
    "/dashboard/audit",
    `<h2>Audit Log (last ${rows.length})</h2>
    <table>
      <thead><tr><th>ID</th><th>Actor</th><th>Action</th><th>Object</th><th>Outcome</th><th>Reason</th><th>When</th></tr></thead>
      <tbody>${body}</tbody>
    </table>`,
  );
}

export interface SettingsState {
  metaConfigured: boolean;
  kieConfigured: boolean;
  apiVersion: string;
  adAccountId: string;
  metaConnectionState: string;
}

export function renderSettings(s: SettingsState): string {
  return shell(
    "/dashboard/settings",
    `<h2>Settings &amp; Credentials</h2>
    <div class="grid">
      <div class="card"><div class="label">Meta Credentials</div>
        <div class="value">${s.metaConfigured ? '<span class="pill ok">configured</span>' : '<span class="pill fail">missing</span>'}</div>
        <div class="sub">Ad Account: ${escapeHtml(s.adAccountId || "-")} · API ${escapeHtml(s.apiVersion)}</div></div>
      <div class="card"><div class="label">Connection state</div>
        <div class="value"><span class="pill ${s.metaConnectionState === "valid" ? "ok" : s.metaConnectionState === "unknown" ? "muted" : "fail"}">${escapeHtml(s.metaConnectionState)}</span></div>
        <div class="sub">Owner harus re-issue token kalau invalid.</div></div>
      <div class="card"><div class="label">KIE.ai</div>
        <div class="value">${s.kieConfigured ? '<span class="pill ok">configured</span>' : '<span class="pill muted">not set</span>'}</div>
        <div class="sub">Image generation API.</div></div>
    </div>
    <h2>Environment variables</h2>
    <p>Set the following in <code>.env</code> or systemd <code>EnvironmentFile</code>:</p>
    <pre>META_APP_ID
META_APP_SECRET
META_ACCESS_TOKEN
META_AD_ACCOUNT_ID
META_API_VERSION
KIE_API_KEY
KIE_API_BASE_URL
KIE_CALLBACK_BASE_URL</pre>`,
  );
}
