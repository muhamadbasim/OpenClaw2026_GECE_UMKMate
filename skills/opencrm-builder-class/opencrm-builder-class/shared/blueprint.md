# Blueprint — Shared Contracts

## Objective
Folder shared mendokumentasikan tipe FE/BE yang harus dipakai ulang oleh frontend dan backend.

## Source path
`shared/`

## File structure
```text
shared/
  TYPES.md
  blueprint.md
```

## Design Token
- Shared types tidak mendefinisikan warna secara langsung.
- Jika ada tipe status/tone untuk UI, gunakan tone semantic: `success`, `warning`, `danger`, `neutral`, bukan hex atau class Tailwind.
- Rendering visual tetap mengikuti token di `frontend/UI-REFERENCE.md`.

## Design System
- Semua payload yang tampil di UI harus bisa dirender oleh komponen OpenCRM tanpa mapping ad hoc.
- Gunakan response envelope dan status string konsisten agar halaman screenshot scope tidak butuh improvisasi.

## Implementation status
### Selesai
- [x] Shared contracts blueprint.
- [x] `TYPES.md` sebagai referensi tipe utama.

### Belum / pending
- Tidak ada item pending.
