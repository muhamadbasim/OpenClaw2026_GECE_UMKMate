# Blueprint — Builder Class Root

## Objective
Root folder ini adalah paket instruksi OpenCRM untuk OpenClaw. Folder ini tidak berisi app runtime; semua kode hasil generate wajib ditulis ke `$OPENCRM_APP`.

## Mandatory Build Contract
- Baca `OPENCLAW.md` sebelum file lain.
- `OPENCLAW.md` adalah single start file: siswa cukup upload zip, minta OpenClaw baca file itu, lalu lanjut/progress.
- Exact rebuild references wajib dibaca sebelum implementasi: `reference/source/INDEX.md`, `backend/reference/INDEX.md`, dan `frontend/reference/INDEX.md`.
- Untuk GCLAW no-sudo/rootless containers, jalankan `npm run openclaw:gclaw` dan baca `Gclaw/README.md`.
- Buat struktur source sesuai `OPENCLAW.md` section 8 sebelum lint/build/dev/test.
- Untuk frontend, ikuti `frontend/NAVIGATION-SCOPE.md` dan `frontend/UI-REFERENCE.md` sebagai kontrak visual.
- Backend/database boleh tetap lengkap; sidebar frontend hanya boleh menampilkan menu pada screenshot scope.
- Detail root lama ada di `reference/root/` hanya sebagai arsip pendalaman, bukan entrypoint utama.

## Design Token
- Token canonical ada di `frontend/UI-REFERENCE.md` bagian Design System Foundation.
- Gunakan Geist Variable, Tailwind CSS v4, `@theme inline`, CSS variables OKLCH, dan token `--background`, `--foreground`, `--card`, `--primary`, `--muted`, `--border`, `--radius`.
- Jangan hard-code palet baru untuk UI OpenCRM; semua warna/spacing/radius diturunkan dari token tersebut.

## Design System
- Gunakan shadcn/Radix primitives, lucide-react icons, dan kelas OpenCRM `ocm-*`.
- Sidebar wajib mengikuti `frontend/NAVIGATION-SCOPE.md`: hanya Dashboard, Inbox, Handover, Orders, Pelanggan, Products, Broadcast, Workflow, AI Agents, AI Playground, Knowledge Base, Settings.
- Menu Metrics, Analytics, Developers, Apps, Integration, Help, Pipeline tidak boleh tampil di sidebar.

## Implementation status
### Selesai
- [x] Root contract untuk OpenClaw.
- [x] GCLAW rootless launcher contract.
- [x] Design token dan design system root tersedia.

### Belum / pending
- Tidak ada item pending.
