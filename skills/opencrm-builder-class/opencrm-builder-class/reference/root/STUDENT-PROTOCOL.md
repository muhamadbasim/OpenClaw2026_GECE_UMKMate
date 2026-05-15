# Student Protocol — Low Effort OpenClaw Flow

Tujuan file ini: siswa tidak perlu mikir urutan kerja. Siswa cukup bilang `lanjut` untuk meneruskan gate berikutnya atau `progress` untuk melihat status.

## Prompt Awal Untuk Siswa
Gunakan prompt ini setelah zip builder class terpasang:

```text
Baca OPENCLAW.md dulu. Kerjakan OpenCRM dari builder class ini ke folder app output sesuai OPENCLAW.
Ikuti gate satu per satu. Jangan lint, build, test, dev, start server, atau smoke browser sebelum semua folder dan file source parity selesai sesuai SOURCE-TREE-PARITY.md.
Login dan register wajib mengikuti AUTH-PARITY.md dan Better Auth root endpoints.
Untuk akurasi implementasi, baca SOURCE-REFERENCE.md dan SOURCE-REFERENCE.md di setiap folder utama sebelum menulis file pada folder itu.
Fokus frontend sidebar sesuai screenshot scope di frontend/NAVIGATION-SCOPE.md. Kalau saya bilang "lanjut", kerjakan gate berikutnya. Kalau saya bilang "progress", laporkan gate, file yang sudah dibuat, dan file yang masih kurang.
```

## Makna `lanjut`
Saat siswa mengetik `lanjut`, OpenClaw wajib:

1. Baca status gate terakhir dari catatan kerja.
2. Kerjakan hanya gate berikutnya yang belum selesai.
3. Buat folder/file yang diwajibkan gate itu.
4. Jangan lompat ke lint/build/dev/test.
5. Akhiri jawaban dengan:

```text
Gate: <nama gate>
Status: selesai / belum selesai
Berikutnya: ketik "lanjut"
```

## Makna `progress`
Saat siswa mengetik `progress`, OpenClaw wajib melaporkan:

```text
Gate aktif:
File/folder sudah dibuat:
File/folder kurang:
Command yang masih dilarang:
Langkah berikutnya:
```

`progress` tidak boleh menjalankan lint/build/dev/test. `progress` hanya baca file, cek struktur, dan lapor.

## Stop Condition Sebelum Run
OpenClaw wajib menolak menjalankan command ini sampai source parity gate selesai:

- `bun run lint`
- `bunx biome`
- `tsc --noEmit`
- `bun run build:*`
- `vite build`
- `bun test`
- `bun run dev:*`
- `bun run start:*`
- `./run-backend.sh`
- `./run-frontend.sh`
- browser smoke test

## Frontend Scope Yang Dinilai
Sidebar dan halaman yang dinilai mengikuti screenshot:

- Dashboard
- Inbox
- Handover
- Orders
- Pelanggan
- Products
- Broadcast
- Workflow
- AI Agents
- AI Playground
- Knowledge Base
- Settings

Menu ini wajib ditakedown dari sidebar:

- Metrics
- Analytics
- Developers
- Apps
- Integration
- Help
- Pipeline

Backend, database, dan API untuk fitur di luar screenshot boleh tetap ada jika sudah ada di kontrak, tapi jangan dimunculkan di sidebar.

## Auth Yang Wajib Berhasil
- Register lewat `/auth/sign-up/email`.
- Login lewat `/auth/sign-in/email`.
- Keduanya wajib `credentials: 'include'`.
- User wajib tersimpan di `scalechat_user`.
- Token jika ada wajib tersimpan di `scalechat_token`.
- Org/app context wajib sync via `/api/auth/context`.
- Detail lengkap ada di `AUTH-PARITY.md`.
