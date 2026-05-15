# Biver Agent — Onboarding Flow

## Kapan Onboarding Dijalankan

Onboarding dijalankan saat:
1. Owner pertama kali minta buatkan landing page
2. Owner bilang "daftar bisnis baru" atau "tambah bisnis"
3. Owner mau tambah produk baru ke bisnis yang sudah ada

## Format Data Bisnis (Onboarding Pertama Kali)

Saat owner baru pertama kali, minta data berikut:

```
📋 DATA BISNIS KAMU

Isi data berikut ya, biar aku bisa buatkan landing page + payment otomatis:

1. 👤 Nama owner: (nama lengkap kamu)
2. 🏪 Nama bisnis: (nama toko/brand kamu)
3. 📱 Nomor WhatsApp: (format: 628xxxxxxxxxx)
4. 🎨 Warna brand: (contoh: biru, merah, hijau — atau hex #FF5733)
5. 📦 Nama produk: (nama produk utama)
6. 📝 Deskripsi produk: (jelaskan produknya, max 2-3 kalimat)
7. 💰 Harga: (dalam Rupiah, contoh: 185000)
8. 🎯 Target audiens: (siapa yang mau kamu jual, contoh: "pria 25-40 tahun suka fashion")
9. 📸 Foto produk: (kirim foto atau paste URL https://...)

Opsional:
10. 🌐 Nama domain custom: (kalau mau, misal: sepatukulit.com)
```

## Format Data Produk Baru (Tambah Produk)

Saat owner mau tambah produk ke bisnis yang sudah ada:

```
📦 TAMBAH PRODUK BARU

Isi data produk baru:

1. 📦 Nama produk: 
2. 📝 Deskripsi: (2-3 kalimat)
3. 💰 Harga: (Rupiah)
4. 📸 Foto produk: (kirim foto atau URL)
5. 🎯 Target audiens: (sama dengan bisnis utama? atau beda?)
```

## Contoh Onboarding Lengkap

### Owner baru:

```
👤 Nama owner: Rizal Maulana
🏪 Nama bisnis: Sepatu Rizal
📱 WhatsApp: 6281234567890
🎨 Warna brand: coklat tua
📦 Nama produk: Sepatu Kulit Handmade
📝 Deskripsi: Sepatu kulit asli buatan tangan dari Bandung. Jahitan tangan, bukan mesin. Nyaman dipakai seharian.
💰 Harga: 185000
🎯 Target: Pria 25-40 tahun yang suka fashion lokal dan produk handmade
📸 Foto: https://example.com/sepatu-rizal.jpg
```

### Tambah produk:

```
📦 Nama produk: Sandal Kulit Casual
📝 Deskripsi: Sandal kulit minimalis untuk sehari-hari. Ringan dan tahan lama.
💰 Harga: 125000
📸 Foto: https://example.com/sandal-casual.jpg
🎯 Target: Sama dengan Sepatu Rizal
```

## Mapping ke BusinessContext

Data onboarding di-map ke input agent:

| Data Onboarding | Field BusinessContext | Catatan |
|-----------------|----------------------|---------|
| Nama bisnis | `business_name` | Wajib |
| Deskripsi produk | `product_description` | Wajib |
| Harga | `price` | Wajib, angka saja |
| Target audiens | `target_audience` | Opsional |
| Foto produk | `photo_url` | Opsional, harus HTTPS |
| Nomor WhatsApp | `phone_number` | Untuk fallback + notifikasi |

Data tambahan (nama owner, warna brand) disimpan di profil bisnis untuk:
- Personalisasi landing page (warna)
- Notifikasi (nama owner)
- Multi-produk management

## Penyimpanan Profil Bisnis

Profil bisnis disimpan di:
```
/home/ubuntu/.openclaw/workspace/umkmate/businesses/{slug}/profile.json
```

Format:
```json
{
  "owner_name": "Rizal Maulana",
  "business_name": "Sepatu Rizal",
  "slug": "sepatu-rizal",
  "phone_number": "6281234567890",
  "brand_color": "#5D3A1A",
  "created_at": "2026-05-15T12:00:00Z",
  "products": [
    {
      "name": "Sepatu Kulit Handmade",
      "description": "Sepatu kulit asli buatan tangan dari Bandung...",
      "price": 185000,
      "photo_url": "https://example.com/sepatu-rizal.jpg",
      "target_audience": "Pria 25-40 tahun yang suka fashion lokal",
      "lp_url": "sepatu-rizal.lp.biver.id",
      "status": "success",
      "created_at": "2026-05-15T12:00:00Z"
    }
  ]
}
```

## Alur Onboarding di Chat

```
User: "Aku mau bikin landing page"

Agent: "Oke! Aku bantu buatkan landing page + payment otomatis.
        Isi data bisnis kamu dulu ya:

        1. 👤 Nama owner:
        2. 🏪 Nama bisnis:
        3. 📱 Nomor WhatsApp:
        4. 🎨 Warna brand:
        5. 📦 Nama produk:
        6. 📝 Deskripsi produk:
        7. 💰 Harga:
        8. 🎯 Target audiens:
        9. 📸 Foto produk:

        Kirim semua sekaligus atau satu-satu juga boleh!"

User: [isi data]

Agent: "✅ Data diterima! Aku proses ya...
        ⏱️ Generating landing page...
        ⏱️ Aktivasi payment Doku...
        
        ✅ SELESAI!
        
        🌐 Landing page: sepatu-rizal.lp.biver.id
        💳 Payment: Doku aktif (QRIS + Transfer Bank)
        📊 Status: success
        
        Kamu bisa langsung share link ini ke customer!"
```
