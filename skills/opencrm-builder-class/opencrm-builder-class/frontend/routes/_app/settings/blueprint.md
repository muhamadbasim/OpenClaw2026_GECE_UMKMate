# Blueprint — settings

**Route:** `/_app/settings`
**Source:** `apps/frontend/src/routes/_app/settings.tsx`
**Lines:** 1194 | **Size:** 40KB

## Fungsi
Multi-tab settings hub. Tab persisted via URL `?tab=`.

## Tabs → Components
| Tab | Component |
|-----|-----------|
| `general` | Inline (profile, dark mode, compact mode) |
| `ai-models` | `<AIConfigurationManager />` |
| `pakasir` | `<PakasirSettingsManager />` |
| `labels` | Inline (label CRUD + color picker) |
| `ai-personas` | `<AIAgentPersonaManager />` + `<CustomerLevelAgentMappingManager />` |
| `whatsapp` | `<WhatsAppSettingsManager />` |
| `security` | Inline (change password) |
| `notifications` | Inline (sound + browser notification toggles) |
| `localization` | Inline (timezone, language) |
| `developer` | Inline (link to /developers) |
| `teams` | `<AgentsManagementPage />` (from team.tsx) |

## Key behaviors
- URL sync: `?tab=X` → `window.history.replaceState()`
- Theme toggle: `next-themes` + animated circular reveal (`animateThemeChange()`)
- Labels: direct `fetch()` calls to `/api/labels`

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
