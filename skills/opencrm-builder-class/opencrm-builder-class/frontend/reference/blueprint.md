# Blueprint - Frontend Reference

## Objective
This folder stores exact split frontend source references from the final OpenCRM app so OpenClaw can rebuild frontend parity with low student effort.

## Usage Contract
- Start with `INDEX.md`.
- Use `FRONTEND-SOURCE-MANIFEST.json` for machine-readable path lookup.
- Use `files/*.md` as per-file source references.
- Write generated runtime code only to `$OPENCRM_APP/apps/frontend`.
- Keep sidebar visibility constrained by `frontend/NAVIGATION-SCOPE.md`, including the visible `AI Agents` route.

## Design Token
- Reference files preserve exact Tailwind class usage from final source.
- Canonical tokens remain documented in `frontend/UI-REFERENCE.md` and final source `apps/frontend/src/styles.css`.
- Do not invent a new token system while recreating referenced files.

## Design System
- Reference files preserve shadcn/Radix components, lucide-react icons, OpenCRM `ocm-*` classes, public auth-page layout, settings tabs, WhatsApp provider UI, AI Agents pages, and sidebar structure.
- Hidden compatibility routes may exist in source reference, but visible navigation must follow screenshot scope.

## Implementation Status
### Selesai
- [x] Frontend source split reference generated.
- [x] Index and manifest generated.

### Belum / pending
- Tidak ada item pending.
