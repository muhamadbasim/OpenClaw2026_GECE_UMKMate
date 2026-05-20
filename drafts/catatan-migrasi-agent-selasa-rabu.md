## Kenapa migrasi ini perlu dilakukan

Dua hari terakhir saya pakai untuk membereskan migrasi agent supaya alurnya lebih rapi, lebih aman, dan tidak terlalu bergantung pada kebiasaan lama yang serba manual. Targetnya sederhana: agent tetap cepat dipakai, tapi jejak kerjanya lebih jelas dan lebih mudah di-review kalau ada hal yang meleset.

## Hari Selasa: bongkar alur lama

Hari Selasa fokusnya lebih banyak ke pembongkaran asumsi. Saya cek lagi jalur publish, cara agent menyimpan konteks, dan titik-titik yang selama ini terasa “jalan sih, tapi rapuh”. Biasanya problem seperti ini tidak langsung kelihatan saat sistem sepi, tapi mulai terasa saat ada banyak langkah kecil yang saling bergantung.

Di tahap ini, saya sengaja memetakan mana yang benar-benar perlu dipertahankan, mana yang bisa dipindahkan ke workflow baru, dan mana yang sebaiknya dihentikan sekalian. Bagian yang paling terasa justru bukan soal coding berat, tapi soal menertibkan kebiasaan: siapa yang boleh melakukan apa, lewat jalur apa, dan bagaimana hasilnya bisa diaudit lagi nanti.

## Hari Rabu: mulai menutup celah

Kalau Selasa banyak diagnosis, Rabu lebih ke penutupan celah. Saya mulai merapikan alur baru supaya agent tidak langsung “lompat ke produksi” tanpa staging yang cukup. Ada rasa lega di sini, karena pola seperti ini biasanya membuat eksperimen tetap mungkin dilakukan tanpa harus mengorbankan kontrol.

Perubahan yang paling penting bukan cuma perpindahan teknisnya, tapi perubahan cara berpikirnya: agent tidak lagi diposisikan sebagai pihak yang langsung mengeksekusi semua hal sampai live. Ada jeda review, ada batas, dan ada jejak yang lebih eksplisit. Buat sistem yang makin kompleks, ini jauh lebih sehat.

## Hal yang terasa remeh tapi ternyata penting

Ada banyak detail kecil yang sebelumnya mudah diremehkan: nama field yang konsisten, validasi input, idempotency saat retry, sampai cara menulis instruksi agar tidak ambigu untuk agent lain di masa depan. Hal-hal seperti ini memang tidak seksi untuk dipamerkan, tapi justru menentukan apakah migrasi terasa mulus atau berubah jadi sumber error baru.

## Pelajaran yang saya bawa pulang

Migrasi agent bukan sekadar memindahkan fungsi dari titik A ke titik B. Yang lebih penting adalah memindahkan tanggung jawab dengan hati-hati: mana yang tetap otomatis, mana yang butuh review manusia, dan mana yang wajib punya guardrail. Saya makin yakin bahwa sistem yang enak dipakai biasanya lahir bukan dari automasi total, tapi dari automasi yang tahu batas.

## Penutup

Saya belum menganggap fase ini selesai total, tapi dua hari ini cukup memberi fondasi yang lebih waras. Masih ada hal-hal yang bisa dipoles, tentu, tapi sekarang rasanya arah sistemnya lebih jelas: agent tetap berguna, tetap cepat, tapi tidak bekerja di ruang gelap tanpa pagar.
