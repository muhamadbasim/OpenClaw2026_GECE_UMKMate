# Blueprint — routes/_app/developers

**Source:** `apps/frontend/src/routes/_app/developers/`
**Files:** -model.ts,api-documentation.tsx,api-tools,api-tools.tsx,index.tsx,messages-sent-by-api.tsx,webhooks.tsx

## Navigation Visibility
This route is hidden compatibility scope for this class. Do not add it to `OPENCRM_NAV_ITEMS`, Sidebar, BottomNav, or primary command shortcuts. See `frontend/NAVIGATION-SCOPE.md`.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
