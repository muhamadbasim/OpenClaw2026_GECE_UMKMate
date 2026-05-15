---
name: biver-agent
version: 0.1.0
description: "Buat landing page + payment Doku untuk UMKM via Biver.id API. Input: nama bisnis, deskripsi produk, harga. Output: URL landing page + status payment."
keywords: ["landing page", "biver", "doku", "payment", "umkm", "umkmate", "lp"]
user-invocable: true
---

# Biver Agent — Landing Page + Payment

## Apa yang dilakukan skill ini

Membuat landing page lengkap dengan payment Doku (QRIS + transfer bank) untuk UMKM Indonesia via Biver.id API. Cukup berikan info bisnis, dan agent akan:

1. Generate landing page via AI (Biver.id)
2. Publish ke URL publik (`{slug}.lp.biver.id`)
3. Aktifkan payment Doku otomatis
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

| Field | Wajib | Keterangan |
|-------|-------|------------|
| business_name | Ya | Nama bisnis (1-100 karakter) |
| product_description | Ya | Deskripsi produk (1-2000 karakter) |
| price | Ya | Harga dalam Rupiah (>= 0) |
| target_audience | Tidak | Deskripsi target audiens (max 500 karakter) |
| photo_url | Tidak | URL foto produk (harus HTTPS) |
| phone_number | Tidak | Nomor WA owner untuk fallback/notifikasi |

## Output

```json
{
  "lp_url": "sepatu-rizal.lp.biver.id",
  "payment_active": true,
  "doku_merchant_id": "doku_merchant_abc123",
  "status": "success"
}
```

Status: `success` (LP + payment aktif), `partial` (LP jadi, payment gagal), `fallback` (gagal total, pakai link WA)

## Error handling

- Retry otomatis 1x (delay 2 detik) pada timeout/5xx/429
- Fallback ke WhatsApp link jika tetap gagal
- Notifikasi WA ke owner saat gagal (jika token tersedia)
- Semua operasi di-audit log dengan correlation_id

## Implementasi

```bash
cd /home/ubuntu/.openclaw/workspace/umkmate/agent-1-biver
source .env
node dist/index.js
```

## Onboarding

Saat user pertama kali minta buatkan landing page, atau bilang "daftar bisnis baru", jalankan alur onboarding dari `ONBOARDING.md`. Minta data bisnis lengkap sebelum menjalankan agent.

### Format Data Bisnis (minta ke owner):

```
1. 👤 Nama owner
2. 🏪 Nama bisnis
3. 📱 Nomor WhatsApp (628xxxxxxxxxx)
4. 🎨 Warna brand (contoh: biru, merah, atau hex #FF5733)
5. 📦 Nama produk
6. 📝 Deskripsi produk (2-3 kalimat)
7. 💰 Harga (Rupiah)
8. 🎯 Target audiens
9. 📸 Foto produk (kirim foto atau URL)
```

### Format Tambah Produk Baru:

```
1. 📦 Nama produk
2. 📝 Deskripsi (2-3 kalimat)
3. 💰 Harga (Rupiah)
4. 📸 Foto produk
5. 🎯 Target audiens (sama atau beda?)
```

Lihat `ONBOARDING.md` untuk detail lengkap alur dan penyimpanan profil.

## Environment yang dibutuhkan

- `BIVER_API_KEY` (wajib) — API key dari biver.id ✅ sudah dikonfigurasi
- `WHATSAPP_API_TOKEN` (opsional) — untuk notifikasi gagal
- `AUDIT_LOG_PATH` (opsional, default: `./logs/audit.jsonl`)
