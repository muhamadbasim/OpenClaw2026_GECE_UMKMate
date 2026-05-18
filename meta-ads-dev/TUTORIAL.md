# Tutorial Meta Ads Dev — Dari Nol Sampai Operasi Rutin

Panduan ini menuntun dari install pertama, pengisian kredensial, sampai workflow harian: bikin campaign, pasang rule otomatis, generate creative, dan baca insight.

> Server sudah live di `http://localhost:3020`. Dashboard di `http://localhost:3020/dashboard`.

---

## Bagian 1 — Konsep dasar

Ada **2 proses** yang share 1 PostgreSQL:

| Proses | Fungsi | Cara start |
|--------|--------|------------|
| **API** (`bun run dev:api`) | HTTP server di port `:3020` — semua REST endpoint + dashboard HTML | wajib hidup |
| **Worker** (`bun run dev:worker`) | pg-boss consumer — sync Meta, polling KIE, callback handling | hidup di production; opsional saat dev manual |

Database: `meta_ads_dev` di Postgres `:5432`. **Terpisah** dari `opencrm-app` (`opencrm` DB).

---

## Bagian 2 — Setup awal (one-time)

### 2.1. Pastikan Postgres + Redis running

```bash
pg_isready -h localhost -p 5432   # → accepting connections
```

### 2.2. Install dependency

```bash
cd /home/ubuntu/.openclaw/workspace/meta-ads-dev
bun install
```

### 2.3. Buat database (kalau belum ada)

```bash
PGPASSWORD=postgres createdb -U postgres -h localhost -p 5432 meta_ads_dev
PGPASSWORD=postgres psql -U postgres -h localhost -p 5432 -d meta_ads_dev \
  -f drizzle/0000_unknown_living_tribunal.sql
PGPASSWORD=postgres psql -U postgres -h localhost -p 5432 -d meta_ads_dev \
  -f drizzle/migrate-phase567.sql
```

### 2.4. Isi `.env`

File `.env` sudah dibuat dengan default lokal. Untuk pakai fitur write Meta + KIE, isi nilai berikut:

```bash
# Meta Marketing API — wajib untuk Phase 1, 2, 3, 4
META_APP_ID=1234567890
META_APP_SECRET=abc123...
META_ACCESS_TOKEN=EAAB...
META_AD_ACCOUNT_ID=act_1234567890
META_API_VERSION=v21.0

# KIE.ai — wajib untuk Phase 5 (image generator)
KIE_API_KEY=kie_xxx
KIE_API_BASE_URL=https://api.kie.ai
KIE_CALLBACK_BASE_URL=https://your-domain.example.com   # tanpa kredensial: kosongkan
```

> Tanpa `META_*`: route `/api/v1/{campaigns,adsets,ads,insights,delivery,budget}/*` balas `503 credentials_missing`.
> Tanpa `KIE_API_KEY`: route `/api/v1/kie/*` balas `503 kie_credentials_missing`.
> Route Phase 6/7/8/9 (copy, rules, video stub, dashboard) **tidak butuh kredensial**.

### 2.5. Start

```bash
bun run dev:api      # Terminal 1 — API + dashboard
bun run dev:worker   # Terminal 2 — background worker (opsional saat dev)
```

Buka http://localhost:3020/dashboard → harusnya kelihatan kartu Overview.

---

## Bagian 3 — Workflow harian

### 3.1. Mulai dari brief produk → copy variants (tidak butuh kredensial)

```bash
# Step 1: simpan brief
curl -X POST http://localhost:3020/api/v1/copy/briefs \
  -H "content-type: application/json" -d '{
    "id": "kopi-sruput-2026q2",
    "productName": "Kopi Sruput",
    "audience": "freelancer Jakarta usia 25-35",
    "valueProps": [
      "bangun pagi tanpa drama",
      "biji kopi premium dari Toraja",
      "harga teman, sachet 2.500 rupiah"
    ],
    "tone": "conversational"
  }'

# Step 2: generate 3 variant
curl -X POST http://localhost:3020/api/v1/copy/generate \
  -H "content-type: application/json" \
  -d '{"briefId":"kopi-sruput-2026q2","count":3}'

# Step 3: review draft mentah pakai rubric
curl -X POST http://localhost:3020/api/v1/copy/review \
  -H "content-type: application/json" -d '{
    "draft": {
      "headline": "Hemat waktu pagi tiap hari",
      "primaryText": "Kopi siap diseduh dalam 30 detik. Praktis dan enak.",
      "callToAction": "Coba sekarang"
    }
  }'
# → score clarity, conciseness, callToAction (0..1) + totalScore + issues
```

Lihat hasil di dashboard? Phase 6 belum punya halaman dedicated — tapi total `Copy Variants` muncul di kartu Overview, dan API list ada di:

```bash
curl http://localhost:3020/api/v1/copy/briefs/kopi-sruput-2026q2/variants | jq
```

---

### 3.2. Buat aturan otomatis (rules) — tidak butuh kredensial

Rule = "JIKA kondisi MAKA aksi". Tersimpan sebagai draft dulu, baru aktifkan.

```bash
# Create rule: pause ad otomatis kalau CTR < 0.5% selama 7 hari
curl -X POST http://localhost:3020/api/v1/rules \
  -H "content-type: application/json" -d '{
    "name": "auto-pause low CTR",
    "description": "safety net agar tidak boncos",
    "evaluationSpec": {
      "conditions": [
        {"metric":"ctr","operator":"lt","value":0.5,"window":"last_7d"}
      ]
    },
    "executionSpec": { "action": "pause_ad" },
    "createdBy": "operator:basim"
  }'
# → returned: { id: 1, state: "draft", readable: "Rule \"...\": JIKA ctr < 0.5 (7 hari terakhir) MAKA pause ad." }

# Aktifkan
curl -X POST http://localhost:3020/api/v1/rules/state \
  -H "content-type: application/json" -d '{
    "id": 1,
    "state": "active",
    "reason": "verified safe by basim",
    "actor": "operator:basim"
  }'

# Lihat di dashboard
# → http://localhost:3020/dashboard/rules
```

**Combinator AND/OR + multi-condition:**
```json
{
  "evaluationSpec": {
    "combinator": "and",
    "conditions": [
      {"metric":"ctr","operator":"gt","value":2,"window":"last_3d"},
      {"metric":"spend","operator":"gt","value":50000,"window":"last_3d"}
    ]
  },
  "executionSpec": { "action":"increase_budget", "budgetDeltaPct": 20 }
}
```

State machine rule: `draft → active → paused → archived`. Setiap transisi wajib `reason` dan ditulis ke audit log.

---

### 3.3. Generate creative video (stub) — tidak butuh kredensial

Stub provider berguna untuk dev tanpa burning kredit asli.

```bash
# Submit task
curl -X POST http://localhost:3020/api/v1/video/tasks \
  -H "content-type: application/json" -d '{
    "prompt": "orang minum kopi pagi cerah, smiling, 9:16",
    "aspectRatio": "9:16",
    "durationSec": 6
  }'
# → { id: 1, state: "running", externalTaskId: "stub_xxx" }

# Poll setelah 2 detik
sleep 2.5
curl http://localhost:3020/api/v1/video/tasks/1/poll
# → { state: "succeeded", outputs: [{ url: "https://stub.local/video/...mp4" }] }

# Lihat di Creative Library
# → http://localhost:3020/dashboard/assets
```

Saat real provider dikonek, tinggal swap `createStubProvider()` dengan provider asli — interface sama.

---

### 3.4. Generate creative image lewat KIE.ai — butuh `KIE_API_KEY`

```bash
# Submit
curl -X POST http://localhost:3020/api/v1/kie/tasks \
  -H "content-type: application/json" -d '{
    "prompt": "secangkir kopi panas di meja kayu, cahaya pagi, ig 1:1",
    "size": "1024x1024"
  }'
# → kie_tasks row created, state=running

# Poll status (KIE eksternal task id dari response)
curl http://localhost:3020/api/v1/kie/tasks/<EXTERNAL_TASK_ID>/poll

# Atau pakai callback (production):
# Pasang Caddy reverse-proxy ke /api/v1/kie/callback,
# isi KIE_CALLBACK_BASE_URL di .env
# → KIE akan POST callback waktu task selesai, hasil otomatis masuk ke content_assets
```

**Halt rules** otomatis aktif kalau:
- API key invalid → `state=invalid`
- Credit habis → `state=insufficient_credit`
Setelah halt, semua submit berikutnya kena `409 credential_halt` sampai owner ganti API key.

---

### 3.5. Manage Campaigns — butuh Meta credentials valid

#### Sync hierarchy yang sudah ada di Meta

```bash
curl -X POST http://localhost:3020/api/v1/campaigns/sync \
  -H "content-type: application/json" -d '{
    "adAccountId": "act_1234567890",
    "pageSize": 50,
    "reason": "initial sync",
    "actor": "operator:basim"
  }'
# → { campaigns: N, adsets: N, ads: N, durationMs: ... }
```

Setelah sync, dashboard `/dashboard/campaigns` akan tampil 5 kolom: ID, Name, Status, Effective, Daily, Lifetime budget.

#### Create campaign baru (default safe — PAUSED)

```bash
curl -X POST http://localhost:3020/api/v1/campaigns \
  -H "content-type: application/json" -d '{
    "name": "Promo Lebaran 2026",
    "objective": "OUTCOME_SALES",
    "dailyBudgetMinor": 150000,
    "reason": "kickoff campaign Lebaran",
    "actor": "operator:basim"
  }'
# → { id: "120211...", correlationId: "..." }
# Default status PAUSED supaya tidak langsung live tanpa diminta (per blueprint §B).
```

#### Tambah ad set di campaign

```bash
curl -X POST http://localhost:3020/api/v1/adsets \
  -H "content-type: application/json" -d '{
    "campaignId": "120211000000001",
    "name": "Greater Jakarta 25-35",
    "dailyBudgetMinor": 75000,
    "optimizationGoal": "OFFSITE_CONVERSIONS",
    "billingEvent": "IMPRESSIONS",
    "targeting": { "geo_locations": { "countries": ["ID"] } },
    "reason": "split geo",
    "actor": "operator:basim"
  }'
```

#### Tambah ad

```bash
curl -X POST http://localhost:3020/api/v1/ads \
  -H "content-type: application/json" -d '{
    "adsetId": "120211100000001",
    "name": "Lebaran Hero Video",
    "creativeId": "23850000000001",
    "reason": "deploy hero creative",
    "actor": "operator:basim"
  }'
```

---

### 3.6. Start/Stop ads

```bash
# Pause campaign
curl -X POST http://localhost:3020/api/v1/delivery/toggle \
  -H "content-type: application/json" -d '{
    "level": "campaign",
    "objectId": "120211000000001",
    "desired": "PAUSED",
    "reason": "performance below threshold last 3d",
    "actor": "operator:basim"
  }'

# Resume
curl -X POST http://localhost:3020/api/v1/delivery/toggle \
  -H "content-type: application/json" -d '{
    "level":"campaign","objectId":"120211000000001","desired":"ACTIVE",
    "reason":"weekend boost","actor":"operator:basim"
  }'
# Response menyertakan blockers[] kalau parent (campaign/adset) tidak deliverable.
```

---

### 3.7. Budget control — aman, dengan guard

```bash
# 1. Cek di mana budget berada (campaign vs adset)
curl http://localhost:3020/api/v1/budget/location/120211000000001
# → { location: "campaign" | "adset", current, syncedAt }

# 2. Naikkan budget dengan reason
curl -X POST http://localhost:3020/api/v1/budget/change \
  -H "content-type: application/json" -d '{
    "campaignId": "120211000000001",
    "newBudgetMinor": 180000,
    "budgetType": "daily_budget",
    "reason": "scale up after CTR 2.3% sustained 5 days",
    "actor": "operator:basim"
  }'
```

**Safety rails (bypass dengan `force: true`):**
- Tolak kalau snapshot stale (>24 jam)
- Tolak kalau perubahan > 3x atau < 1/3 budget lama (fat-finger guard)

---

### 3.8. Ads Analysis — insight + rekomendasi

```bash
curl -X POST http://localhost:3020/api/v1/insights/summary \
  -H "content-type: application/json" -d '{
    "objectId": "120211000000001",
    "level": "campaign",
    "range": { "since": "2026-05-11", "until": "2026-05-17" },
    "compareTo": { "since": "2026-05-04", "until": "2026-05-10" }
  }'
# Response:
# {
#   totals: { impressions, clicks, spend, ctr, cpm, cpc },
#   delta:  { impressionsPct, clicksPct, spendPct, ctrPct, cpcPct },
#   recommendations: [{ level, code, message }]
# }
```

Strategi: snapshot-first. Read pertama hit Meta dan upsert ke `meta_insight_snapshots`. Read kedua dengan range sama balas dari snapshot — hemat API quota.

Rekomendasi otomatis termasuk: `low_volume`, `low_ctr`, `strong_ctr`, `no_clicks_with_spend`, `high_cpc`, `stable`.

---

## Bagian 4 — Monitoring harian

### 4.1. Dashboard pages

| URL | Fungsi |
|-----|--------|
| `/dashboard` | Counter cards: connections, campaigns, rules, assets, kie/video tasks, copy, audit |
| `/dashboard/campaigns` | Read-only campaign explorer dari snapshot |
| `/dashboard/rules` | Daftar rule + logic dalam Bahasa Indonesia |
| `/dashboard/assets` | Creative library (image + video) |
| `/dashboard/audit` | 50 audit entry terakhir |
| `/dashboard/settings` | Status credential Meta + KIE |

### 4.2. JSON summary

```bash
curl http://localhost:3020/api/v1/monitoring/summary | jq
```

### 4.3. Healthcheck

```bash
curl http://localhost:3020/health
# → { status: "ok", checks: { db, queue }, capabilities: { meta, kie } }
```

---

## Bagian 5 — Troubleshooting

### "credentials_missing" di route Meta

Berarti `META_*` env belum diisi. Edit `.env` → restart `bun run dev:api`.

### "credential_halt" saat hit Meta

Auth manager mendeteksi token invalid/expired/no permission. Cek `meta_connections.state`:

```bash
PGPASSWORD=postgres psql -U postgres -h localhost -p 5432 -d meta_ads_dev \
  -c "SELECT ad_account_id, state, last_error->>'kind' AS kind FROM meta_connections;"
```

Owner harus regenerate token, update `META_ACCESS_TOKEN`, lalu reset state:

```sql
UPDATE meta_connections SET state='unknown', invalidated_at=NULL
WHERE ad_account_id='act_xxxxx';
```

Restart API.

### Audit kurang lengkap?

Semua write Meta menulis 2 row: `meta_request_logs` (HTTP + fbtrace_id) dan `operation_audits` (business-level).

```bash
PGPASSWORD=postgres psql -U postgres -h localhost -p 5432 -d meta_ads_dev \
  -c "SELECT id, action, outcome, error->>'kind' AS err FROM operation_audits ORDER BY id DESC LIMIT 10;"
```

### Reset DB demo data tanpa drop schema

```bash
PGPASSWORD=postgres psql -U postgres -h localhost -p 5432 -d meta_ads_dev -c "
  TRUNCATE meta_campaign_snapshots, meta_adset_snapshots, meta_ad_snapshots,
           meta_insight_snapshots, meta_request_logs, meta_connections,
           rule_drafts, copy_variants, briefs, kie_tasks, video_tasks,
           content_assets, operation_audits RESTART IDENTITY CASCADE;"
```

---

## Bagian 6 — Production deployment singkat

Sesuai blueprint TECHSTACK §Deployment layout:

```
/opt/meta-ads-dev/app          ← bun build → dist/, copy ke sini
/opt/meta-ads-dev/data/assets  ← upload local cache
/opt/meta-ads-dev/backups
```

**systemd unit** (contoh):
```ini
# /etc/systemd/system/meta-ads-api.service
[Unit]
Description=Meta Ads Dev API
After=postgresql.service
[Service]
EnvironmentFile=/etc/meta-ads-dev/api.env
WorkingDirectory=/opt/meta-ads-dev/app
ExecStart=/usr/bin/node dist/api/server.js
Restart=on-failure
[Install]
WantedBy=multi-user.target
```

Sama untuk `meta-ads-worker.service`.

**Caddy** (HTTPS + KIE callback ingress):
```caddy
ads.example.com {
    reverse_proxy localhost:3020
}
```

---

## Bagian 7 — Cheat sheet

```bash
# Start
cd /home/ubuntu/.openclaw/workspace/meta-ads-dev && bun run dev:api

# Test typecheck + tests
bun run typecheck && bun run test

# Build production
bun run build && ls dist/

# DB shortcut
alias mads_psql='PGPASSWORD=postgres psql -U postgres -h localhost -p 5432 -d meta_ads_dev'
mads_psql -c "\dt"
```

**API root tree:**
```
/                            → service info
/health                      → health + capabilities
/dashboard                   → HTML overview
/dashboard/{campaigns,rules,assets,audit,settings}
/api/v1/monitoring/summary
/api/v1/copy/{briefs,generate,review}
/api/v1/rules{,/state}
/api/v1/video/tasks
/api/v1/kie/{tasks,callback}                        (kalau KIE_API_KEY ada)
/api/v1/{campaigns,adsets,ads,campaigns/sync}       (kalau META_* ada)
/api/v1/insights/{summary,rows}                     (kalau META_* ada)
/api/v1/delivery/toggle                             (kalau META_* ada)
/api/v1/budget/{location/:id,change}                (kalau META_* ada)
```

Semua write punya `correlationId` di response — gunakan untuk telusur audit + request log.
