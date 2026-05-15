# Source Reference Pack — How To Use

Tujuan: memberi OpenClaw referensi source yang cukup akurat untuk replicate OpenCRM tanpa membagikan full source code mentah.

## Rule
- Setiap folder utama punya satu `SOURCE-REFERENCE.md`.
- File ini berisi canonical snippets, file responsibilities, dan implementation shape.
- Jangan treat snippet sebagai full file. Gunakan sebagai pola untuk rebuild.
- Jika `SOURCE-REFERENCE.md` konflik dengan blueprint lama, pilih `SOURCE-REFERENCE.md`, `AUTH-PARITY.md`, dan `frontend/NAVIGATION-SCOPE.md`.

## Read Order
1. `OPENCLAW.md`
2. `AUTH-PARITY.md`
3. `SOURCE-TREE-PARITY.md`
4. `SOURCE-REFERENCE.md`
5. Folder-specific `SOURCE-REFERENCE.md`
6. Folder-specific `blueprint.md`
7. Folder-specific `PRD.md` and `MEMORY.md`

## Folder Reference Map
```text
backend/SOURCE-REFERENCE.md
backend/modules/SOURCE-REFERENCE.md
backend/modules/auth/SOURCE-REFERENCE.md
database/SOURCE-REFERENCE.md
frontend/SOURCE-REFERENCE.md
frontend/routes/SOURCE-REFERENCE.md
frontend/routes/_app/SOURCE-REFERENCE.md
frontend/routes/login/SOURCE-REFERENCE.md
frontend/routes/register/SOURCE-REFERENCE.md
frontend/components/SOURCE-REFERENCE.md
frontend/components/opencrm/SOURCE-REFERENCE.md
frontend/lib/SOURCE-REFERENCE.md
shared/SOURCE-REFERENCE.md
```

## Accuracy Strategy
OpenClaw should rebuild by folder:

1. Create folder/file shell from `SOURCE-TREE-PARITY.md`.
2. Read the folder `SOURCE-REFERENCE.md`.
3. Implement the minimum canonical source shape from snippets.
4. Fill behavior from blueprint/API contracts.
5. Only after source parity, run verification gates.

## No Full Source Policy
Do not paste entire source files into generated docs or student prompts. Use:

- exact function names
- exact endpoint names
- exact storage keys
- exact CSS classes/tokens
- compact canonical snippets
- acceptance checklist

This gives deterministic output while avoiding a full source dump.
