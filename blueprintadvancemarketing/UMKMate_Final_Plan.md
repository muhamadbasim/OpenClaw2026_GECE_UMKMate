# UMKMate — Final Project Plan
## "AI Agent Teman Bisnis UMKM Indonesia"
*Hackathon Submission Document — v2.0 Final*

---

## Executive Summary

UMKMate adalah sistem multi-agent berbasis OpenClaw yang membantu UMKM Indonesia membangun infrastruktur digital lengkap — landing page, payment, iklan, konten organik, dan CRM — hanya dari satu input percakapan. Target pengguna: 64 juta UMKM Indonesia yang 85% masih manual dan 90% kalah bersaing dengan produk impor di e-commerce.

**Tagline:** *"Satu chat. 47 detik. Infrastruktur digital setara perusahaan Rp500 juta/tahun."*

**Problem Statement (Persona Pak Rizal):**
- Rizal Maulana, 32 tahun, Bandung — penjual sepatu kulit handmade Rp185.000
- Kalah dengan produk China Rp45.000 di Shopee karena algoritma tidak pernah push produknya
- Pernah coba Meta Ads: habis Rp500.000 dalam 3 hari, 0 penjualan
- Kembali ke door-to-door. *"Setiap coba digitalisasi, malah rugi."*
- Ini lebih emosional dari yang belum pernah coba — juri akan langsung empati

---

## Arsitektur Sistem

### Revised Architecture — All via OpenClaw

```
┌─────────────────────────────────────────────────────────────┐
│               UMKMate — OpenClaw Agent Suite                │
│                                                             │
│  ORCHESTRATOR: OpenClaw AI Agent                            │
│       │                                                     │
│       ├── Tool 1: Biver.id API                              │
│       │   → Generate + publish landing page                 │
│       │   → Aktifkan Doku payment (embedded)                │
│       │   → Expose endpoint data transaksi Doku             │
│       │                                                     │
│       ├── Tool 2: Meta Ads MCP                              │
│       │   → mcp.facebook.com/ads                            │
│       │   → Create campaign + ad otomatis (TOF)             │
│       │   → Fallback jika gagal → organic mode              │
│       │                                                     │
│       ├── Tool 3: Repliz API (via OpenClaw instruction)     │
│       │   → Generate konten + caption AI                    │
│       │   → Kirim instruksi jadwal ke Repliz                │
│       │   → Auto-post + auto-reply DM                       │
│       │                                                     │
│       ├── Tool 4: Doku MCP (BARU — Special Track)           │
│       │   → Cek saldo & data transaksi langsung             │
│       │   → Tanpa login ke dashboard Doku                   │
│       │   → Notifikasi WhatsApp jika ada transaksi baru     │
│       │                                                     │
│       └── Tool 5: OpenClaw CRM (opsional, jika waktu cukup) │
│           → WhatsApp AI flow                                │
│           → Lead follow-up otomatis                         │
└─────────────────────────────────────────────────────────────┘
```

### Catatan Penting Perubahan Arsitektur

**Keputusan: Pisah Doku MCP sebagai Tool Mandiri (Tool 4)**

Sebelumnya ide Special Track adalah "abandoned cart recovery via CRM WhatsApp + payment link Doku." Namun setelah dikritisi:

> ❌ **Masalah ide lama:** Biver sudah mengintegrasikan Doku untuk payment. Abandoned cart recovery via CRM hanya applicable jika ada sistem cart tracking — Biver tidak expose data ini ke CRM eksternal secara native.

> ✅ **Ide yang lebih kuat (dan lebih valid):** Gunakan **Doku MCP Server** sebagai tool mandiri di dalam Orchestrator. Fungsinya: agent bisa query status transaksi, cek saldo, dan ambil data order langsung dari OpenClaw — tanpa user harus login ke dashboard Doku. Ini seamless, real value, dan technically valid karena Doku memang menyediakan MCP server resmi.

**Kenapa ini lebih baik untuk Special Track:**
- Demonstrable dalam 47 detik demo — agent bisa bilang "3 transaksi masuk hari ini, total Rp555.000"
- Tidak bergantung pada CRM yang bersifat opsional
- Memanfaatkan Doku MCP yang production-ready (bukan workaround)
- Value proposition jelas: UMKM tidak perlu buka laptop untuk cek saldo — tanya ke agent saja

---

## Decision Logic (Mermaid Flowchart)

```mermaid
flowchart TD
    A([🟢 INPUT\nNama bisnis + produk + target + budget?]) --> B

    B[Parse Input\nExtract: nama, produk, harga, target, budget] --> C

    C[Agent 1: Landing Page\nBiver.id API] --> D{LP berhasil?}

    D -->|✅ Sukses| E[Aktifkan Payment\nDoku embedded via Biver\n+ Expose Doku MCP endpoint]
    D -->|❌ Gagal| D1[Retry 1x]
    D1 --> D2{Berhasil?}
    D2 -->|✅| E
    D2 -->|❌| D3[Log Error\nNotif WA ke UMKM\nLanjut tanpa LP]
    D3 --> F

    E --> F{Ada budget iklan?}

    F -->|✅ Ada budget| G[Agent 2A: Meta Ads MCP\nCreate Campaign TOF\nBudget + targeting otomatis\nLink ke landing page]
    F -->|❌ Tidak ada| H[Agent 2B: Organic Only\nRepliz API\nDouble frekuensi konten\nLink LP di setiap post]

    G --> G1{Meta Ads berhasil?}
    G1 -->|✅| I
    G1 -->|❌ Gagal/Error| H

    H --> I[Agent 3: Organic Social\nRepliz API\nGenerate 3 konten + caption\nSchedule auto-post\nAktifkan auto-reply DM]

    I --> J[Agent 4: Doku MCP\nQuery status transaksi\nCek saldo real-time\nNotifikasi WA jika ada order baru]

    J --> K{CRM diaktifkan?\n(Opsional)}

    K -->|✅ Ya| L[Agent 5: CRM\nOpenClaw CRM\nWhatsApp AI flow\nLead → greeting → info → follow-up]
    K -->|❌ Tidak| M

    L --> M[📊 OUTPUT SUMMARY\n✅ Landing page URL\n✅ Payment Doku aktif\n✅ Traffic channel: Ads / Organic\n✅ 3 konten terjadwal\n✅ Doku MCP: saldo & transaksi live\n✅ CRM status\n⏱️ Waktu eksekusi]

    style A fill:#22c55e,color:#fff
    style M fill:#3b82f6,color:#fff
    style D3 fill:#ef4444,color:#fff
    style H fill:#f59e0b,color:#000
    style G fill:#8b5cf6,color:#fff
    style J fill:#0ea5e9,color:#fff
```

---

## 4 Agent + 1 Orchestrator — Detail Implementasi

### Orchestrator: OpenClaw AI Agent

**Fungsi:** Menerima input natural language dari UMKM, parse konteks, dan mendelegasikan ke tool yang tepat secara berurutan. Mengelola state, error handling, retry logic, dan menyusun output summary.

**Input yang diproses:**
```
"Nama bisnis: Sepatu Rizal
Produk: sepatu kulit handmade Rp185.000
Target: pria 25-40 tahun suka fashion lokal
Budget iklan: Rp100.000/hari"
```

**Output akhir:** Summary dalam format yang bisa dibaca UMKM non-teknis.

---

### Agent 1: Landing Page via Biver.id API

**Tool:** Biver.id API
**Referensi:** biver.id/docs

**Fungsi:**
- Generate landing page dari template berdasarkan input produk/bisnis
- Publish ke URL: `biver.id/{nama-bisnis}`
- Aktifkan Doku payment (QRIS + transfer bank) secara otomatis embedded di LP

**Alur:**
1. POST ke Biver API dengan payload: nama bisnis, deskripsi produk, harga, foto (jika ada), target audiens
2. Biver generate LP dan return URL
3. Doku payment otomatis terintegrasi di LP (fitur native Biver + Doku)
4. Orchestrator menyimpan URL untuk digunakan di Meta Ads dan Repliz

**Error Handling:**
- Retry 1x jika timeout atau API error
- Jika tetap gagal: log error, notif WhatsApp ke UMKM, lanjutkan workflow tanpa LP
- Fallback: gunakan WhatsApp link sebagai destination ads/konten

**Output:** `{ lp_url: "biver.id/sepatu-rizal", payment_active: true, doku_merchant_id: "xxx" }`

---

### Agent 2A: Meta Ads MCP (jika ada budget)

**Tool:** Meta Ads MCP — `mcp.facebook.com/ads`
**Kondisi aktif:** Hanya jika user provide budget iklan

**Fungsi:**
- Buat campaign Top-of-Funnel (TOF) otomatis
- Set targeting berdasarkan input user (usia, gender, minat)
- Set budget harian dari input user
- Link destination ke LP yang dibuat Agent 1

**Alur:**
1. Orchestrator ekstrak: budget, target demografi, target minat dari input
2. Panggil Meta Ads MCP: create campaign → create ad set (targeting) → create ad (creative dari deskripsi produk)
3. Return campaign ID dan status

**Error Handling:**
- Jika Meta Ads gagal/error: fallback otomatis ke Agent 2B (Organic)
- Log error untuk transparansi ke user

**Output:** `{ campaign_id: "xxx", status: "active", daily_budget: 100000, estimated_reach: "5.000-15.000" }`

---

### Agent 2B: Organic Only via Repliz (jika tidak ada budget / fallback)

**Tool:** Repliz API
**Referensi:** api.repliz.com/public-json

**Kondisi aktif:** Tidak ada budget iklan, atau Meta Ads gagal

**Fungsi dalam mode organic-only:**
- Double frekuensi posting konten (6 post/minggu vs 3)
- Sertakan LP link di setiap post caption
- Aktifkan auto-reply DM dengan pesan yang lebih agresif

---

### Agent 3: Organic Social via Repliz API

**Tool:** Repliz API
**Referensi:** api.repliz.com/public-json
**Selalu aktif** (baik ada budget maupun tidak)

**Fungsi:**
- Generate 3 konten sosial media (teks + caption + hashtag)
- Schedule auto-post ke platform yang terhubung
- Aktifkan auto-reply DM

**Alur:**
1. Orchestrator kirim konteks: produk, harga, target audiens, tone bisnis, LP URL
2. Repliz generate 3 variasi konten
3. Schedule posting: hari 1 (launching), hari 3 (testimonial angle), hari 5 (CTA diskon/urgency)
4. Aktifkan auto-reply DM: jika ada pesan masuk, balas otomatis dengan info produk + LP link

**Konten yang dihasilkan (contoh untuk Pak Rizal):**

> Post 1 (Launching): "Sepatu kulit handmade Bandung. Jahitan tangan, bukan mesin. Rp185.000 bukan harga mahal — itu harga kejujuran. [link LP]"

> Post 2 (Sosial Proof): "Sudah 47 pembeli bulan ini. Mereka bilang: 'Kualitasnya beda banget sama yang di marketplace.' [link LP]"

> Post 3 (Urgency): "Stok terbatas — dibuat satu per satu. Pesan sekarang sebelum sold out. [link LP]"

**Output:** `{ posts_scheduled: 3, auto_reply: "active", next_post: "2026-05-16 08:00" }`

---

### Agent 4: Doku MCP — Transparansi Transaksi Real-Time ⭐ (Special Track)

**Tool:** Doku MCP Server
**Referensi:** docs.doku.com/accept-payments/integration-tools/doku-mcp-server

**Ini adalah keputusan final untuk Special Track — menggantikan ide abandoned cart recovery.**

**Fungsi:**
- Query status transaksi terbaru dari akun Doku merchant
- Cek saldo/settlement yang tersedia
- Ambil ringkasan order (jumlah transaksi, total revenue hari ini)
- Kirim notifikasi WhatsApp otomatis ke UMKM jika ada transaksi baru masuk

**Kenapa ini lebih valid dari abandoned cart recovery:**

| Aspek | Abandoned Cart via CRM | Doku MCP Tool (Dipilih) |
|-------|------------------------|--------------------------|
| Technical validity | ❌ Biver tidak expose cart data ke CRM eksternal | ✅ Doku MCP production-ready, endpoint tersedia |
| Demo-ability | ❌ Sulit didemonstrasikan real-time | ✅ Bisa live query saat demo: "3 transaksi hari ini" |
| Value untuk UMKM | Medium — butuh cart abandonment terjadi | ✅ High — langsung terasa manfaatnya sejak hari 1 |
| Kompleksitas integrasi | Tinggi (3 sistem: Biver+Doku+CRM) | Rendah (1 MCP call dari Orchestrator) |
| Risiko demo gagal | Tinggi | Rendah |

**Alur implementasi:**
1. Saat Agent 1 sukses membuat LP + Doku payment, Orchestrator menyimpan `doku_merchant_id`
2. Agent 4 menggunakan Doku MCP untuk register polling/webhook transaksi
3. Setiap ada transaksi baru: Agent 4 query Doku MCP → kirim notifikasi summary ke UMKM via WA

**Contoh notifikasi WA yang dikirim Agent 4:**
> "🎉 Ada order baru masuk! Sepatu Rizal — Rp185.000. Total hari ini: 3 transaksi = Rp555.000. Saldo siap settle: Rp540.000. [Lihat detail di LP]"

**Output saat demo:**
```
✅ Doku MCP aktif
📊 Transaksi hari ini: 3
💰 Total revenue: Rp555.000
💳 Saldo tersedia: Rp540.000
🔔 Notifikasi WA: aktif
```

---

### Agent 5 (Opsional): CRM via OpenClaw CRM

**Tool:** OpenClaw CRM
**Referensi:** goakal.com/arieko/openclaw-advance-crm
**Kondisi aktif:** Hanya jika waktu build masih cukup

**Fungsi:**
- WhatsApp AI flow: lead masuk → greeting → info produk → follow-up
- Lead scoring sederhana (sudah klik LP, sudah DM, belum beli)
- Follow-up otomatis H+1 dan H+3 jika belum ada pembelian

**Catatan:** Ini bersifat enhancement, bukan core. Jika tidak sempat dibangun, workflow tetap complete dengan 4 agent (LP + Ads/Organic + Repliz + Doku MCP).

---

## Prioritas Build

| Urutan | Komponen | Tool | Status |
|--------|----------|------|--------|
| 1 | Landing Page + Payment | Biver.id API + Doku (embedded) | Core — wajib |
| 2 | Meta Ads / Organic | Meta Ads MCP + Repliz API | Core — wajib |
| 3 | Organic Scheduling | Repliz API | Core — wajib |
| 4 | Doku MCP Monitoring | Doku MCP Server | Special Track — wajib |
| 5 | CRM WhatsApp | OpenClaw CRM | Opsional — jika sempat |

---

## Script Demo 2 Menit

### [0:00–0:15] — Hook
Tampilkan foto Pak Rizal (UMKM sepatu Bandung)

> *"Pak Rizal sudah coba Meta Ads. Habis Rp500.000 dalam 3 hari. Nol penjualan. Teknologi terasa seperti jebakan."*

### [0:15–0:25] — Problem Statement
> *"Ini bukan masalah Pak Rizal saja. Ini masalah 64 juta UMKM Indonesia. 90% kalah di e-commerce karena tidak punya infrastruktur digital yang proper."*

### [0:25–0:30] — Solusi 1 Kalimat
> *"UMKMate — satu chat, semua berjalan."*

### [0:30–1:30] — Live Demo (tampilkan stopwatch di pojok kanan atas)

**Input yang diketik:**
```
Nama bisnis: Sepatu Rizal
Produk: sepatu kulit handmade Rp185.000
Target: pria 25-40 tahun suka fashion lokal
Budget iklan: Rp100.000/hari
```

**Terminal log yang muncul secara real-time:**
```
⏱️ 00:01 — Parsing context...
             ✅ Bisnis: Sepatu Rizal | Produk: sepatu kulit | Budget: Rp100rb/hari

⏱️ 00:05 — [Agent 1] Building landing page via Biver.id...
             ✅ LP live: biver.id/sepatu-rizal
             ✅ Payment Doku + QRIS aktif

⏱️ 00:12 — [Agent 2] Creating Meta Ads campaign...
             ✅ Campaign TOF aktif | Budget Rp100.000/hari
             ✅ Target: Pria 25-40, fashion lokal | Est. reach: 8.000-20.000/hari

⏱️ 00:22 — [Agent 3] Generating organic content via Repliz...
             ✅ 3 konten terjadwal: 16 Mei | 18 Mei | 20 Mei
             ✅ Auto-reply DM aktif

⏱️ 00:35 — [Agent 4] Doku MCP — monitoring transaksi...
             ✅ Webhook aktif | Notifikasi WA: ON
             📊 Saldo hari ini: Rp0 (baru launch)

⏱️ 00:47 — ✅ SELESAI

📋 SUMMARY:
   🌐 Landing Page: biver.id/sepatu-rizal
   💳 Payment: Doku + QRIS aktif
   📢 Ads: Meta Campaign active (Rp100rb/hari)
   📅 Konten: 3 post terjadwal
   🔔 Monitoring: Doku MCP live
```

**[Klik URL biver.id/sepatu-rizal — muncul LP live di browser]**

### [1:30–2:00] — Impact + Close

> *"47 detik. Pak Rizal sekarang punya infrastruktur digital yang setara perusahaan Rp500 juta per tahun.*
>
> *Landing page. Payment. Iklan. Konten terjadwal. Monitoring transaksi real-time.*
>
> *Semua ini — dari satu chat.*
>
> **UMKMate — bukan tools. Ini keadilan teknologi."**

---

## Strategi Penilaian Juri — Taktik per Kriteria

| Kriteria | Bobot | Taktik Spesifik |
|----------|-------|-----------------|
| **Creativity** | 30% | Framing "keadilan teknologi" + Persona Pak Rizal yang sudah pernah gagal (lebih emosional dari yang belum coba) + tagline "47 detik setara Rp500 juta/tahun" |
| **Autonomy** | 30% | Live terminal log dengan stopwatch + decision fallback Ads→Organic terbukti + retry logic di kode + Agent 4 Doku MCP query tanpa intervensi manusia |
| **Technical** | 20% | 4 real tool calls: Biver API + Meta MCP + Repliz + Doku MCP. Mermaid diagram di README. Error handling eksplisit dengan fallback path. |
| **Use Case** | 10% | Data: 64 juta UMKM, 90% kalah di e-commerce impor, 85% masih manual — semua masuk slide 1. Persona konkret dan relatable. |
| **Deployability** | 10% | Semua tools production-ready. Biaya nyata: Biver + Repliz ~Rp18.000/bulan + Meta MCP gratis + Doku MCP gratis |
| **Special Track** | +Rp2jt | Doku MCP sebagai standalone monitoring tool — query saldo & transaksi real-time dari Orchestrator tanpa login ke dashboard Doku |

---

## Pitch Deck — Struktur Slide

### Slide 1: Hook (foto Pak Rizal + angka)
- Foto UMKM sepatu Bandung
- "Rp500.000. 3 hari. 0 penjualan."
- "64 juta UMKM Indonesia menghadapi masalah yang sama"

### Slide 2: Root Cause
- Bukan karena UMKM malas digitalisasi
- Karena tool digital terlalu kompleks, terlalu mahal, terlalu berisiko
- "Teknologi yang seharusnya membantu, malah jadi jebakan"

### Slide 3: Solusi — UMKMate
- "Satu chat. Semua berjalan."
- Diagram arsitektur (ASCII atau visual)
- 5 infrastruktur dari 1 input

### Slide 4: Demo Screenshot
- Terminal log 47 detik
- Screenshot LP live
- Dashboard Doku MCP (saldo + transaksi)

### Slide 5: Tech Stack
- OpenClaw (Orchestrator)
- Biver.id API (LP + Payment)
- Meta Ads MCP (Traffic berbayar)
- Repliz API (Organic + auto-post)
- Doku MCP (Monitoring transaksi)

### Slide 6: Biaya & Impact
- Biaya: ~Rp18.000/bulan (Biver + Repliz)
- Meta Ads: sesuai budget UMKM (mulai Rp10.000/hari)
- Doku MCP: gratis
- Value: setara infrastruktur digital perusahaan Rp500jt/tahun

### Slide 7: Close — Keadilan Teknologi
- "Pak Rizal tidak butuh konsultan digital marketing seharga Rp5 juta/bulan"
- "Dia butuh UMKMate"
- CTA + demo link

---

## Kritik & Perbaikan dari Konsep Awal

### ✅ Yang Sudah Benar dan Dipertahankan
1. **Persona Pak Rizal** — sudah sangat kuat karena dia sudah pernah gagal (lebih emosional)
2. **Decision fallback Ads→Organic** — logic yang solid dan realistic
3. **Retry logic di LP** — menunjukkan autonomous error handling
4. **Tagline "47 detik"** — konkret, memorable, verifiable saat demo

### ⚠️ Yang Dikoreksi

**1. Special Track — Abandoned Cart → Doku MCP Monitoring**
- *Masalah lama:* Abandoned cart recovery asumsi Biver expose cart data ke CRM eksternal — ini tidak valid secara teknis
- *Koreksi:* Gunakan Doku MCP sebagai tool monitoring transaksi mandiri. Lebih valid, lebih demonstrable, lebih seamless.

**2. Jumlah Agent**
- *Semula:* 4 agent
- *Koreksi:* 5 tool (4 core + 1 opsional CRM), dengan Doku MCP sebagai Tool 4 yang mandiri bukan sub-fitur CRM

**3. Naming Konsistensi**
- Ganti "Agent 2A/2B" menjadi kondisi dalam satu tool dengan fallback logic — lebih clean secara arsitektur

**4. Output Summary Demo**
- Tambahkan data Doku MCP (saldo + transaksi count) di output summary untuk menunjukkan value Special Track saat demo

### 💡 Rekomendasi Tambahan

**README GitHub:**
Sertakan Mermaid flowchart di README.md. Juri teknis akan langsung terkesan melihat decision logic yang terdokumentasi dengan baik.

**Error State di Demo:**
Pertimbangkan simulate satu error (misalnya Meta Ads gagal) dan tunjukkan fallback ke organic — ini justify klaim "autonomous" secara visual.

**Biaya Real:**
Slide 6 harus menyebut angka konkret: "Total biaya infrastruktur: Rp18.000/bulan + budget iklan sesuai kemampuan UMKM."

---

## Data Pendukung & Referensi Teknis

| Tool | Endpoint / Docs | Status |
|------|-----------------|--------|
| Biver.id API | biver.id/docs | Production-ready |
| Meta Ads MCP | mcp.facebook.com/ads | Production-ready |
| Repliz API | api.repliz.com/public-json | Production-ready |
| Doku MCP Server | docs.doku.com/accept-payments/integration-tools/doku-mcp-server | Production-ready |
| OpenClaw CRM | goakal.com/arieko/openclaw-advance-crm | Production-ready |

### Statistik UMKM Indonesia
- 64 juta UMKM di Indonesia (2024)
- 90% produk e-commerce bersumber dari impor — UMKM lokal kalah bersaing
- 85% UMKM masih mengelola bisnis secara manual
- Hanya ~20% UMKM yang pernah mencoba iklan digital

---

## Checklist Final Sebelum Demo

- [ ] Biver.id API key sudah dikonfigurasi di OpenClaw
- [ ] Meta Ads MCP sudah terkoneksi dengan akun Facebook Business
- [ ] Repliz API key sudah dikonfigurasi
- [ ] Doku MCP sudah di-setup dengan merchant credentials (bisa gunakan sandbox untuk demo)
- [ ] OpenClaw workflow sudah ditest end-to-end dengan input Pak Rizal
- [ ] Terminal log sudah berjalan real-time (bukan simulasi pre-recorded)
- [ ] Stopwatch visible di pojok kanan atas layar saat demo
- [ ] LP di biver.id/sepatu-rizal bisa diklik live dari browser
- [ ] Slide deck final sudah di-export ke PDF sebagai backup
- [ ] README GitHub sudah berisi Mermaid diagram + instruksi setup

---

*Dokumen ini adalah final plan UMKMate untuk keperluan hackathon submission.*
*Last updated: 15 Mei 2026*
