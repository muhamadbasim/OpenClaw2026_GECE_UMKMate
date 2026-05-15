# Blueprint — Library Utilities

## Objective
Core library utilities: API client (2658 lines), Eden Treaty setup, Socket.IO client, organization context, role-based access guard, chat preferences, timezone, dan utilities.

## Source path
`apps/frontend/src/lib/`

## File structure
```
lib/
  api.ts (2658 lines)
  api-enhanced.ts (535 lines)
  organization.ts (521 lines)
  timezone.ts (241 lines)
  agents-api.ts (237 lines)
  timezones.ts (205 lines)
  facebook-sdk.ts (179 lines)
  chat-preferences.ts (155 lines)
  socket.ts (144 lines)
  opencrm-navigation.ts (140 lines)
  utils.ts (131 lines)
  role-access.ts (76 lines)
  server.ts (50 lines)
  notifications.ts (23 lines)
```

## Navigation Contract
`opencrm-navigation.ts` is the only source of truth for sidebar and BottomNav items. It must follow `frontend/NAVIGATION-SCOPE.md`.

Visible nav ids only:

```text
dashboard, inbox, handover, orders, customers, products, broadcast, workflow, ai-agents, ai-playground, knowledge, settings
```

Do not add Metrics, Analytics, Developers, Apps, Integration, Help, or Pipeline to `OPENCRM_NAV_ITEMS`.

## Auth/Organization Contract
Follow `OPENCLAW.md section 9`.

- `organization.ts` must call `GET /api/auth/context` with `credentials: 'include'`.
- `organization.ts` must call `POST /api/auth/onboarding` with `credentials: 'include'` and body `{ companyName, slug }`.
- `organization.ts` builds API base as `${VITE_API_URL}/api`; therefore `VITE_API_URL` should be `http://localhost:3010`, not `http://localhost:3010/api`.
- `organization.ts` must persist `scalechat_org_id`, `scalechat_org_slug`, `scalechat_org_name`, `scalechat_app_slug`, and `scalechat_app_id` to localStorage.
- `organization.ts` must persist `scalechat_org_id`, `scalechat_org_slug`, `scalechat_org_name`, and `scalechat_app_id` to cookies.
- `api.ts` and `server.ts` must send Authorization from `scalechat_token`, org slug from cookie/localStorage, and app id from cookie/localStorage.

### File descriptions
- **`api.ts`** — 2658 lines
- **`api-enhanced.ts`** — 535 lines
- **`organization.ts`** — 521 lines
- **`timezone.ts`** — 241 lines
- **`agents-api.ts`** — 237 lines
- **`timezones.ts`** — 205 lines
- **`facebook-sdk.ts`** — 179 lines
- **`chat-preferences.ts`** — 155 lines
- **`socket.ts`** — 144 lines
- **`opencrm-navigation.ts`** — 140 lines
- **`utils.ts`** — 131 lines
- **`role-access.ts`** — 76 lines
- **`server.ts`** — 50 lines
- **`notifications.ts`** — 23 lines

## Implementation status
### Selesai
- [x] Directory structure — 14 files, 5183 total lines
- [x] `api.ts` — 2658 lines
- [x] `api-enhanced.ts` — 535 lines
- [x] `organization.ts` — 521 lines
- [x] `timezone.ts` — 241 lines
- [x] `agents-api.ts` — 237 lines
- [x] `timezones.ts` — 205 lines
- [x] `facebook-sdk.ts` — 179 lines
- [x] `chat-preferences.ts` — 155 lines
- [x] `socket.ts` — 144 lines
- [x] `opencrm-navigation.ts` — 140 lines

### Belum / pending
- Tidak ada item pending.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
