# Frontend Source Reference - src/hooks/codemap.md

Original source path: `apps/frontend/src/hooks/codemap.md`
Line count: 17
SHA-256: `bea6d7d7a391415922a5b6fdfbaf909c32fe4df0f67f8bc2e164cee041e6cd8c`

Use this file as an exact source-shape reference when rebuilding the matching frontend file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````md
# apps/frontend/src/hooks/

## Responsibility
Client-side behavioral hooks used by the workspace shell and feature screens.

## Design Patterns
- Thin custom hooks that wrap backend sync plus browser fallback logic
- Side-effect hooks initialize from API/storage on mount and expose imperative update/reset methods

## Data & Control Flow
- `useTimezone()` loads the saved timezone from the API, falls back to browser detection, and updates shared formatter state via `setUserTimezone`
- Manual updates and reset actions round-trip to the backend and then update local hook state

## Integration Points
- Consumed by `src/routes/_app.tsx` during workspace bootstrap
- Relies on `src/lib/api.ts` timezone client and `src/lib/timezone.ts` formatting helpers

````
