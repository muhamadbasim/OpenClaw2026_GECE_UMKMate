# Blueprint — WhatsApp Module

## Objective
WhatsApp Business channel management with Meta OAuth, channel setup wizard, phone number configuration, and Non Official (Baileys) bridge sessions.

## Responsibilities
- WhatsApp channel CRUD
- Meta OAuth flow (login → callback → token exchange)
- Phone number registration + configuration
- Channel setup wizard
- Channel status management
- Multi-channel support per app
- Baileys session creation, restart, webhook config, and outbound bridge send

## File structure
```
modules/whatsapp/
  index.ts (209 lines)
  model.ts (96 lines)
  service.ts (1374 lines)
  baileys-runtime.ts (1167 lines)
  baileys-service-client.ts
  baileys-storage.ts
  webhook-config.ts
```

### File descriptions
- **`index.ts`** — Elysia route plugin. Registers all HTTP endpoints under `/api/whatsapp-channels`. 435 lines.
- **`model.ts`** — Prisma query helpers and request validation models. 96 lines.
- **`service.ts`** — Core business logic. 1374 lines.
- **`baileys-*` files** — Baileys runtime/service/storage bridge and webhook URL config.

## Route prefix
`/api/whatsapp-channels`

## Key tables
- `whatsapp_channels`
- `baileys_sessions`
- `inboxes`

## Implementation status
### Selesai
- [x] Module structure (index.ts + service + model + Baileys bridge files) — total 3000+ lines
- [x] Route registration under `/api/whatsapp-channels`
- [x] Multi-tenant isolation via `app_id` context
- [x] Model — 96 lines
- [x] Service — 1374 lines
- [x] Baileys bridge routes and session persistence

### Belum / pending
- Tidak ada item pending untuk modul ini.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
