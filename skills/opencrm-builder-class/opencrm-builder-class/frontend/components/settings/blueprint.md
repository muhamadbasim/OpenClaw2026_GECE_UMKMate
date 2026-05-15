# Blueprint — Settings Components

## Objective
10 settings manager components, masing-masing mengelola satu domain konfigurasi: AI, WhatsApp, SLA, labels, contacts, auto-assign, Pakasir, customer levels, dll.

## Source path
`apps/frontend/src/components/settings/`

## File structure
```
components/settings/
  AIConfigurationManager.tsx (1380 lines)
  ContactSettingsManager.tsx (790 lines)
  WhatsAppSettingsManager.tsx (573 lines)
  AIAgentPersonaManager.tsx (510 lines)
  LabelsManager.tsx (483 lines)
  CustomerLevelAgentMappingManager.tsx (454 lines)
  KnowledgeManager.tsx (318 lines)
  PakasirSettingsManager.tsx (245 lines)
  SLAManager.tsx (228 lines)
  AutoAssignManager.tsx (201 lines)
```

### File descriptions
- **`AIConfigurationManager.tsx`** — 1380 lines
- **`ContactSettingsManager.tsx`** — 790 lines
- **`WhatsAppSettingsManager.tsx`** — 573 lines
- **`AIAgentPersonaManager.tsx`** — 510 lines
- **`LabelsManager.tsx`** — 483 lines
- **`CustomerLevelAgentMappingManager.tsx`** — 454 lines
- **`KnowledgeManager.tsx`** — 318 lines
- **`PakasirSettingsManager.tsx`** — 245 lines
- **`SLAManager.tsx`** — 228 lines
- **`AutoAssignManager.tsx`** — 201 lines

## Implementation status
### Selesai
- [x] Directory structure — 10 files, 5182 total lines
- [x] `AIConfigurationManager.tsx` — 1380 lines
- [x] `ContactSettingsManager.tsx` — 790 lines
- [x] `WhatsAppSettingsManager.tsx` — 573 lines
- [x] `AIAgentPersonaManager.tsx` — 510 lines
- [x] `LabelsManager.tsx` — 483 lines
- [x] `CustomerLevelAgentMappingManager.tsx` — 454 lines
- [x] `KnowledgeManager.tsx` — 318 lines
- [x] `PakasirSettingsManager.tsx` — 245 lines
- [x] `SLAManager.tsx` — 228 lines
- [x] `AutoAssignManager.tsx` — 201 lines

### Belum / pending
- Tidak ada item pending.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
