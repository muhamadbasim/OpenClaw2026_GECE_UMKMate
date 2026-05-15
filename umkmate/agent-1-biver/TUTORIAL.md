# Tutorial: Menggunakan Biver Agent via OpenClaw

## Cara Kerja

Biver Agent adalah OpenClaw skill yang membuat landing page + payment Doku untuk UMKM. Kamu cukup chat ke OpenClaw dengan info bisnis, dan agent akan:

1. Validasi input
2. Generate landing page via Biver.id API (AI-powered)
3. Publish ke subdomain `{slug}.lp.biver.id`
4. Aktifkan payment Doku (QRIS + transfer bank)
5. Return URL landing page + status payment

Jika gagal: retry 1x → fallback ke WhatsApp link → notifikasi ke owner.

---

## Step 1: Dapatkan Biver.id API Key

1. Buka https://biver.id
2. Daftar/login ke akun Biver
3. Masuk ke Dashboard → Settings → API Keys
4. Generate API key baru
5. Simpan key-nya (format: `bvr_live_xxxxxxxxxxxx`)

---

## Step 2: Setup Environment Variables

Buat file `.env` di folder agent:

```bash
cd /home/ubuntu/.openclaw/workspace/umkmate/agent-1-biver
```

```bash
cat > .env << 'EOF'
# Wajib
BIVER_API_KEY=bvr_live_xxxxxxxxxxxx

# Opsional — untuk notifikasi WhatsApp saat gagal
WHATSAPP_API_TOKEN=EAAxxxxxxx
WHATSAPP_API_URL=https://graph.facebook.com/v18.0

# Opsional — override defaults
BIVER_BASE_URL=https://api.biver.id
AUDIT_LOG_PATH=./logs/audit.jsonl
LOG_LEVEL=info
EOF
```

---

## Step 3: Daftarkan sebagai OpenClaw Skill

Buat file `SKILL.md` di workspace skills agar OpenClaw mengenali agent ini:

```bash
mkdir -p /home/ubuntu/.openclaw/workspace/skills/biver-agent
```

Buat file skill:

```bash
cat > /home/ubuntu/.openclaw/workspace/skills/biver-agent/SKILL.md << 'EOF'
---
name: biver-agent
version: 0.1.0
description: "Buat landing page + payment Doku untuk UMKM via Biver.id API. Input: nama bisnis, deskripsi produk, harga. Output: URL landing page + status payment."
keywords: ["landing page", "biver", "doku", "payment", "umkm", "umkmate"]
user-invocable: true
---

# Biver Agent — Landing Page + Payment

## Apa yang dilakukan skill ini

Membuat landing page lengkap dengan payment Doku (QRIS + transfer bank) untuk UMKM Indonesia. Cukup berikan info bisnis, dan agent akan:

1. Generate landing page via AI (Biver.id)
2. Publish ke URL publik
3. Aktifkan payment otomatis
4. Return URL + status

## Cara pakai

Bilang ke OpenClaw sesuatu seperti:

> "Buatkan landing page untuk Sepatu Rizal. Produk: sepatu kulit handmade Rp185.000. Target: pria 25-40 tahun suka fashion lokal."

Atau format terstruktur:

> "Jalankan biver agent dengan:
> - Nama bisnis: Warung Bu Siti
> - Produk: Nasi goreng spesial Rp25.000
> - Target: mahasiswa dan pekerja kantoran
> - Nomor WA: 6281234567890"

## Input yang diterima

| Field | Wajib | Contoh |
|-------|-------|--------|
| Nama bisnis | Ya | "Sepatu Rizal" |
| Deskripsi produk | Ya | "Sepatu kulit handmade jahitan tangan" |
| Harga | Ya | 185000 |
| Target audiens | Tidak | "Pria 25-40 tahun suka fashion lokal" |
| Foto produk (URL) | Tidak | "https://example.com/foto.jpg" |
| Nomor WhatsApp | Tidak | "6281234567890" |

## Output

```json
{
  "lp_url": "sepatu-rizal.lp.biver.id",
  "payment_active": true,
  "doku_merchant_id": "doku_merchant_abc123",
  "status": "success"
}
```

Status:
- `success` — LP + payment aktif
- `partial` — LP jadi tapi payment gagal
- `fallback` — Gagal total, pakai link WhatsApp

## Jika gagal

- Retry otomatis 1x (delay 2 detik)
- Jika masih gagal: generate link WhatsApp sebagai fallback
- Kirim notifikasi ke owner via WhatsApp (jika token tersedia)

## Implementasi

Source code: `/home/ubuntu/.openclaw/workspace/umkmate/agent-1-biver/`

Jalankan manual:
```bash
cd /home/ubuntu/.openclaw/workspace/umkmate/agent-1-biver
source .env 2>/dev/null
node dist/index.js
```
EOF
```

---

## Step 4: Cara Menggunakan via Chat OpenClaw

Setelah skill terdaftar, kamu bisa chat ke OpenClaw (via Telegram atau web) dengan format natural:

### Contoh 1 — Format natural:

```
Buatkan landing page untuk bisnis saya:
- Nama: Sepatu Rizal
- Produk: Sepatu kulit handmade Bandung, jahitan tangan bukan mesin
- Harga: Rp185.000
- Target: Pria 25-40 tahun yang suka fashion lokal
- WA: 6281234567890
```

### Contoh 2 — Singkat:

```
Buat LP untuk "Kopi Nusantara", kopi arabika single origin Rp45.000, target pecinta kopi 20-35 tahun
```

### Contoh 3 — Dengan foto:

```
Landing page untuk Batik Cirebon:
- Produk: Batik tulis premium motif mega mendung
- Harga: Rp350.000
- Foto: https://example.com/batik-mega-mendung.jpg
- Target: Wanita profesional 30-50 tahun
- WA: 628567890123
```

---

## Step 5: Cara Menjalankan Langsung (Tanpa Chat)

Untuk testing atau integrasi programmatic:

```bash
cd /home/ubuntu/.openclaw/workspace/umkmate/agent-1-biver

# Load env vars
export BIVER_API_KEY=bvr_live_xxxxxxxxxxxx

# Jalankan via Node.js
node -e "
import { register } from './dist/index.js';

const skill = register();
const result = await skill.execute({
  business_name: 'Sepatu Rizal',
  product_description: 'Sepatu kulit handmade Bandung, jahitan tangan',
  price: 185000,
  target_audience: 'Pria 25-40 tahun suka fashion lokal',
  phone_number: '6281234567890'
});

console.log(JSON.stringify(result, null, 2));
"
```

---

## Step 6: Cek Audit Log

Setiap eksekusi dicatat di audit log:

```bash
# Lihat log terbaru
tail -20 /home/ubuntu/.openclaw/workspace/umkmate/agent-1-biver/logs/audit.jsonl

# Filter hanya error
cat logs/audit.jsonl | grep '"level":"error"'

# Cari berdasarkan correlation_id
cat logs/audit.jsonl | grep "abc-123-def"
```

---

## Troubleshooting

| Masalah | Solusi |
|---------|--------|
| `BIVER_API_KEY is empty` | Set env var `BIVER_API_KEY` |
| `Validation failed: business_name is required` | Pastikan input ada nama bisnis |
| `Request timed out after 30000ms` | Biver API lambat, akan retry otomatis |
| `HTTP 401` | API key salah atau expired, generate baru di biver.id |
| `HTTP 429` | Rate limited, agent akan retry 1x otomatis |
| Status `fallback` | Biver API gagal total, link WhatsApp dipakai sebagai pengganti |
| Status `partial` | LP berhasil tapi payment Doku gagal aktif |

---

## Alur Lengkap (Diagram)

```
User chat ke OpenClaw
        ↓
OpenClaw parse input → BusinessContext
        ↓
Biver Agent validate input
        ↓
POST /v1/ai/pages (generate LP via AI)
        ↓
POST /v1/subdomains (buat subdomain)
        ↓
POST /v1/products (buat produk + payment)
        ↓
POST /v1/pages/:id/deploy (publish)
        ↓
Return: { lp_url, payment_active, doku_merchant_id, status }
        ↓
OpenClaw kirim hasil ke user
```

---

## Biaya

- **Biver.id**: Tergantung plan (cek biver.id/pricing)
- **Doku payment**: Gratis setup, fee per transaksi
- **WhatsApp notification**: Gratis jika pakai WhatsApp Business API sandbox

---

## Next Steps

Setelah Agent 1 jalan, lanjut ke:
- **Agent 2**: Meta Ads MCP (buat campaign iklan otomatis)
- **Agent 3**: Repliz API (konten organik + auto-post)
- **Agent 4**: Doku MCP (monitoring transaksi real-time)
