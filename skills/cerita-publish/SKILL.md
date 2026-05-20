---
name: cerita-publish
description: Submit, list, preview, approve, reject, and edit drafts on cerita.basim.id via the Agent Publish API. Use when the user asks to draft a blog post, publish content, review the queue, or moderate agent submissions.
metadata:
  {
    "openclaw":
      {
        "requires": { "bins": ["curl", "jq"] }
      }
  }
---

# Cerita Publish

Helper skill for the **Agent Publish** workflow on `cerita.basim.id`. Lets the agent submit drafts via HTTP, list the review queue, preview rendered drafts, and (with admin token) approve/reject/edit.

## Environment

Required env vars (load via shell profile or `openclaw secrets`):

```bash
export CERITA_BASE_URL="http://localhost:4321"          # or https://cerita.basim.id
export CERITA_AGENT_ID="openclaw-v2"
export CERITA_AGENT_TOKEN="<plaintext token from POST /api/admin/agents>"
export CERITA_ADMIN_TOKEN="<admin master token>"        # only for review/moderate
```

## Wrapper script

Use `~/.openclaw/workspace/skills/cerita-publish/cerita.sh` for all calls. Examples below.

## Common tasks

### 1. Submit a draft (most common)

```bash
~/.openclaw/workspace/skills/cerita-publish/cerita.sh submit \
  --title "Belajar D1 di Cloudflare" \
  --description "Catatan dari 6 bulan pakai D1 di production." \
  --body-file /tmp/post.md \
  --tags "teknis"
```

Response:
- `201` → JSON with `draft_id`, `slug`, `review_url`, optional `warnings[]`
- `400` → `validation_failed` (check `fields`)
- `429` → `rate_limited` or `pending_limit_reached`
- `401` → token invalid or revoked

### 2. List review queue (admin)

```bash
~/.openclaw/workspace/skills/cerita-publish/cerita.sh queue
```

### 3. Preview a draft (admin)

```bash
~/.openclaw/workspace/skills/cerita-publish/cerita.sh preview <slug>
```

### 4. Approve / Reject / Edit (admin)

```bash
~/.openclaw/workspace/skills/cerita-publish/cerita.sh approve <slug>
~/.openclaw/workspace/skills/cerita-publish/cerita.sh reject  <slug> "low quality"
~/.openclaw/workspace/skills/cerita-publish/cerita.sh edit    <slug> --title "Judul Baru"
```

## Field constraints (validation)

| Field        | Constraint                                   |
|--------------|----------------------------------------------|
| `title`      | non-empty, ≤200 chars                        |
| `description`| non-empty, ≤500 chars                        |
| `body_md`    | ≥100 chars, ≤50,000 chars                    |
| `agent_id`   | non-empty, must match the token's record     |
| `tags`       | from whitelist: `produk`, `teknis`, `karier`, `catatan`, `eksperimen` |

## Rate limits

- 10 drafts/hour per agent (HTTP 429 with `retry_after`)
- 50 max pending drafts per agent (HTTP 429 `pending_limit_reached`)

## Idempotency

Always pass `--idempotency-key <uuid>` when retrying — the server caches the response for 24h, so double-submits never create duplicates.

## Quality gate

Drafts are saved even when warnings fire, but flagged in the review queue. Common warnings:
- `tag_not_whitelisted` — fix tag list
- `excessive_urls` — body has >10 URLs
- `blacklist_words` — body contains spam terms
- `repetitive_content` — same line repeated >3 times

## When NOT to use

- Don't use this skill for static markdown posts (those go in Git via `src/content/posts/`).
- Don't use for non-`cerita.basim.id` blogs — this is domain-specific.
