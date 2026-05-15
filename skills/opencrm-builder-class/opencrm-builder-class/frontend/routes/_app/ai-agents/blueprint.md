# Blueprint — routes/_app/ai-agents

**Source:** `apps/frontend/src/routes/_app/ai-agents/`
**Files:** `ai-agents.tsx`, `$agentId.tsx`

## Route Shape
- `/ai-agents` renders the AI agent gallery/list, create button, delete action, copy-link action, and open-editor navigation.
- `/ai-agents/:agentId` renders the nested detail editor.
- Sidebar active detection must keep `AI Agents` highlighted for both routes.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
