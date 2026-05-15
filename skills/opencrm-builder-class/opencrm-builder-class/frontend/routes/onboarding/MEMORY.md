# MEMORY — routes/onboarding

## Source
`apps/frontend/src/routes/`

## Status
- Required generated file: `apps/frontend/src/routes/onboarding.tsx`
- Reference files in builder class:
  - `blueprint.md`
  - `PRD.md`
  - `SOURCE-REFERENCE.md`

## Aturan
- Blueprint: `./blueprint.md`
- PRD: `./PRD.md`
- Source reference: `./SOURCE-REFERENCE.md`
- Frontend MEMORY (root): refer to parent MEMORY.md

## Active Contract
- Onboarding UI uses public auth-page centered card, not app shell.
- API calls are `/api/auth/context` and `/api/auth/onboarding` via `frontend/lib/organization.ts`.
- Never use root `/auth/onboarding`; only login/register use root Better Auth endpoints.
