# Source Reference — Shared Folder

Scope: `shared/`

## Purpose
Shared docs define FE/BE contracts. Use `shared/TYPES.md` as source of truth for:

```text
response envelopes
status strings
conversation/message payloads
handover payloads
commerce payloads
realtime payloads
auth carrier headers/cookies/localStorage
```

## Carrier Contract
Auth and tenant context carriers:

```text
Authorization: Bearer <scalechat_token>
Better Auth session cookie
X-Org-Slug
X-App-Id
X-App-Secret
```

Frontend storage:

```text
scalechat_token
scalechat_user
scalechat_org_id
scalechat_org_slug
scalechat_org_name
scalechat_app_id
```

## Type Strategy
Prefer reusable semantic types:

```ts
type Tone = 'success' | 'warning' | 'danger' | 'neutral' | 'info'
type Status = string
type ISODateString = string
```

Avoid generating UI-specific backend types like Tailwind class names.

## Design Token
Shared contracts use semantic tone/status values only.

## Design System
Frontend maps shared semantic values into OpenCRM components and `ocm-*` classes.
