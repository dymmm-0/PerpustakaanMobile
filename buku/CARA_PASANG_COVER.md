# Cara pasang cover 12 buku

Semua cover sudah dibuat **600×900 px (rasio 2:3), JPG, 28–157 KB** di folder `covers/`.
Cover diambil dari halaman sampul PDF bukunya / sumber sampul yang ditemukan, lalu
disesuaikan ke 600×900 tanpa memotong judul (sisa ruang diisi latar blur dari cover itu sendiri).

## Cara yang disarankan: cover lokal per ISBN (target tepat, offline)

1. Salin folder `covers/` ke `mobile/assets/covers/`.
2. Salin `data.js` ke `mobile/src/data.js`.
   Di `data.js`, tiap buku sudah punya `cover: require('../assets/covers/namafile.jpg')`.
3. Di komponen yang menampilkan cover, pakai urutan prioritas:
   `coverUrl` dari Form Buku admin (kalau diisi) → `cover` lokal dari data → cover bawaan hash ISBN.

Catatan: jangan hanya menambahkan 12 file ini ke array `COVERS` di
`mobile/src/components/BookCover.js`, karena cara itu memilih cover dari hash ISBN
sehingga cover bisa tertukar antar buku. Pakai `cover` per buku di `data.js` supaya tepat.

## Cara URL cover (Form Buku admin)

Kolom `coverUrl` di `data.js` / `buku_perpustakaan.json` sudah diisi untuk buku yang
URL gambar sampulnya ditemukan dan terverifikasi bisa diakses:
Sitti Nurbaya, Habis Gelap Terbitlah Terang, Bahasa Indonesia Kelas XII,
Pride and Prejudice, Alice's Adventures Under Ground, dan
Sejarah Indonesia Semester 1 Kelas XI.

Untuk 6 buku lain URL sampul langsung tidak ditemukan (sampulnya diambil dari PDF),
jadi `coverUrl`-nya `null` — untuk buku-buku itu pakai file lokal di `covers/`.

## Isi paket

- `data.js` — 12 buku siap import di React Native (termasuk `cover`, `coverUrl`, `linkBaca`)
- `buku_perpustakaan.json` — data yang sama dalam JSON
- `covers/` — 12 file cover 600×900 JPG
