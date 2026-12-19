# Perpustakaan Mobile — Kelompok ATEKU

Sistem Informasi Perpustakaan berbasis mobile. Frontend React Native + Expo, backend PHP + MySQL, komunikasi lewat Fetch API dengan Bearer token, sesi disimpan di AsyncStorage.

## Fitur

- Pengunjung (tanpa login): Beranda publik, Katalog, Detail Buku, Tentang Perpustakaan
- Registrasi, login, logout, sesi persisten (AsyncStorage)
- Beranda ringkasan koleksi + peminjaman aktif
- Katalog: pencarian judul/penulis, filter kategori, detail buku
- Pengajuan peminjaman, cek stok, tanggal pinjam/jatuh tempo (7 hari), riwayat
- Admin: CRUD buku, CRUD kategori, setujui/tolak/tandai kembali peminjaman
- Profil: ubah nama, ganti password
- Kartu Anggota Digital (khusus anggota): kartu landscape krem/cokelat, nomor anggota otomatis `AGT-000000`, QR verifikasi, unduh PNG

Status peminjaman: `menunggu` → `disetujui` → `dikembalikan`, atau `menunggu` → `ditolak`.
Stok dipotong saat pengajuan dibuat, dikembalikan saat `ditolak`/`dikembalikan`.

## Struktur

```
backend/
  public/index.php        router API + CORS + error handling
  public/verify.php       halaman verifikasi kartu anggota via QR
  public/.htaccess        rewrite ke index.php
  src/                    config, koneksi PDO, auth token, handler
  database/perpustakaan_mobile.sql
  database/migration_member_card.sql
mobile/
  App.js                  root: font, AuthProvider, ToastProvider, navigator
  src/config.js           alamat API
  src/data.js             data 12 buku + cover lokal per ISBN (dari folder buku/)
  assets/covers/          cover lokal (jpg dari buku/covers + 3 cover bawaan)
  src/theme/tokens.js     token desain Margin
  src/services/api.js     wrapper Fetch + token
  src/context/            AuthContext, ToastContext
  src/navigation/         stack + tab bar teks
  src/screens/            Login, Register, Beranda, Katalog, DetailBuku,
                          FormBuku, Peminjaman, Profil, KelolaKategori,
                          KartuAnggota
  src/screens/guest/      Beranda pengunjung, Katalog pengunjung, Tentang
  src/components/         komponen UI (termasuk MemberCard)
```

## Setup Backend

1. Pastikan proyek berada di `D:\Laragon\www\PerpustakaanMobile` dan Laragon (Apache + MySQL) berjalan.
2. Impor `backend/database/perpustakaan_mobile.sql` lewat phpMyAdmin (berisi seed 12 buku dari `buku/buku_perpustakaan.json`), atau:

   ```powershell
   Get-Content -Raw backend\database\perpustakaan_mobile.sql |
     & 'D:\Laragon\bin\mysql\mysql-8.0.30-winx64\bin\mysql.exe' -u root
   ```

3. Jika database lama sudah pernah diimpor sebelum fitur kartu anggota, jalankan migrasi kolom `member_id` dan pengisian ID anggota lama:

   ```powershell
   Get-Content -Raw backend\database\migration_member_card.sql |
     & 'D:\Laragon\bin\mysql\mysql-8.0.30-winx64\bin\mysql.exe' -u root
   ```

4. Jika user/password MySQL berbeda, ubah `backend/src/config.php`.
5. Cek health endpoint:

   ```
   http://localhost/PerpustakaanMobile/backend/public/api/health
   ```

   Dari HP, ganti `localhost` dengan IP LAN komputer (mis. `http://10.110.145.11/...`).

Akun admin seed:

```
Email    : admin@perpustakaan.test
Password : admin12345
```

Registrasi dari aplikasi selalu membuat akun `user`. Ganti password admin lewat menu Profil setelah login.

## Setup Frontend

```powershell
cd mobile
npm install
npx expo start
```

Scan QR dengan Expo Go (HP dan komputer harus di jaringan yang sama), atau tekan `a` untuk emulator Android.

Alamat API diatur di `mobile/src/config.js`:

```js
const FALLBACK_HOST = '10.110.145.11'; // ganti dengan IP LAN komputer
```

Saat dijalankan lewat Expo Go, host diambil otomatis dari `Constants.expoConfig.hostUri` bila berbentuk IP. Fallback dipakai untuk build/export web. Untuk emulator Android yang tidak bisa mengakses IP LAN, gunakan `10.0.2.2`.

Cek juga `backend/public/.htaccess` — butuh `mod_rewrite` dan `AllowOverride All` (default Laragon sudah aktif).

## Endpoint

Semua respons: `{ success, message, data }`; error validasi menambah `errors`. Endpoint publik bisa diakses tanpa token; endpoint lain butuh header `Authorization: Bearer <token>`.

| Metode | Path | Akses |
| --- | --- | --- |
| GET | `/health` | publik |
| POST | `/auth/register` | publik |
| POST | `/auth/login` | publik |
| GET | `/books` | publik |
| GET | `/books/{isbn}` | publik |
| GET | `/categories` | publik |
| POST | `/auth/logout` | login |
| GET | `/auth/me` | login |
| PUT | `/profile` | login |
| GET | `/dashboard` | login |
| POST | `/categories` | admin |
| PUT/DELETE | `/categories/{id}` | admin |
| POST | `/books` | admin |
| PUT/DELETE | `/books/{isbn}` | admin |
| GET/POST | `/borrowings` | login / user |
| PUT | `/borrowings/{id}` | admin |

Di luar prefix `/api`, halaman publik `GET /backend/public/verify.php?id={member_id}` menampilkan verifikasi keanggotaan (nama, nomor anggota, status) tanpa data sensitif seperti email atau password.

Aturan tambahan:

- ID anggota dibuat otomatis saat registrasi (`AGT-` + ID pengguna 6 digit), tidak berubah saat profil diubah, dan hanya anggota (`role = user`) yang memiliki kartu.
- Admin tidak dapat mengajukan peminjaman (`403`).
- Buku/kategori yang masih dipakai tidak dapat dihapus (`409`).
- Pengajuan ganda untuk buku yang sama saat masih aktif ditolak (`409`).
- Token acak 32 byte disimpan sebagai hash SHA-256 di `auth_tokens`, berlaku 30 hari, dicabut saat logout.

## Catatan Expo Snack

1. Buat Snack baru, unggah isi `mobile/` (tanpa `node_modules`, `dist-web`, `.expo`).
2. Tambahkan dependency: `@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`, `react-native-screens`, `react-native-safe-area-context`, `@react-native-async-storage/async-storage`, `expo-font`, `expo-constants`, `expo-sharing`, `@expo-google-fonts/eb-garamond`, `@expo-google-fonts/ibm-plex-sans`, `react-native-svg`, `react-native-qrcode-svg`, `react-native-view-shot`, `html2canvas-pro`.
3. Unggah `assets/covers/book-navy.png`, `book-orange.png`, `book-sage.png` lewat panel aset Snack, lalu sesuaikan `require(...)` di `src/components/BookCover.js` dengan URL aset Snack.
4. Ubah `FALLBACK_HOST` di `src/config.js` ke IP LAN komputer. HP harus berada di jaringan yang sama dengan Laragon.
5. Snack berjalan di perangkat/browser, bukan di komputer, sehingga `localhost` tidak bisa dipakai.

## Verifikasi

- Backend diuji lewat HTTP: auth, CRUD, pencarian, alur peminjaman, transisi status, pengembalian stok, dan kode error `401/403/404/409/422`.
- Frontend diperiksa dengan `npx expo export --platform android` (bundle native) dan `--platform web` (render layar login, beranda, katalog, detail, formulir, peminjaman, profil, kategori).

Perintah bantu:

```powershell
cd mobile
npx expo export --platform android --output-dir dist-check
npx expo-doctor
```