# Blueprint — Webhook Module

## Objective
Incoming webhook processing for WhatsApp, WhatsApp Baileys, Instagram, and TikTok message events.

## Responsibilities
- WhatsApp webhook verification (GET)
- WhatsApp message webhook processing (POST)
- WhatsApp Baileys webhook authentication and processing
- Instagram webhook processing
- TikTok webhook processing
- Event parsing + BullMQ job dispatch
- Webhook event logging

## File structure
```
modules/webhook/
  index.ts (186 lines)
  model.ts (22 lines)
  service.ts (5219 lines)
```

### File descriptions
- **`index.ts`** — Elysia route plugin. Registers all HTTP endpoints under `/api/v1/webhooks`. 186 lines.
- **`model.ts`** — Prisma query helpers and request validation models. 22 lines.
- **`service.ts`** — Core business logic. 5219 lines.

## Route prefix
`/api/v1/webhooks`

## Key tables
- `webhook_events`

## Implementation status
### Selesai
- [x] Module structure (index.ts + service + model) — total 5427 lines
- [x] Route registration under `/api/v1/webhooks`
- [x] Multi-tenant isolation via `app_id` context
- [x] Model — 22 lines
- [x] Service — 5219 lines
- [x] Baileys webhook route `/whatsapp/baileys`

### Belum / pending
- Tidak ada item pending untuk modul ini.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
