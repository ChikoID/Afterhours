# Instalasi dan pembaruan AFTERHOURS

[Instalasi baru dari awal](../README.md#instalasi) · [Pengujian](regression-testing.md) · [Moonlit Commons](commons.md)

Gunakan satu terminal PowerShell di root proyek untuk setiap tahap. Semua perintah database memakai konfigurasi server. Variabel yang sudah diekspor di terminal dapat mengalahkan nilai `server/.env`.

## Pembaruan instalasi lama

1. Hentikan proses development. Amankan perubahan lokal dan ambil versi kode yang ingin dipasang. Pertahankan kedua file `.env`. Bandingkan nama variabelnya dengan [contoh server](../server/.env.example) dan [contoh client](../client/.env.example).
2. Jika dependensi atau lockfile berubah, ulangi [pemasangan paket](../README.md#2-pasang-dependensi). Jika tidak, jalankan `npm run build:shared`.
3. Pastikan koneksi menunjuk MySQL yang benar. `npm run db:test` menampilkan daftar tabel. Sebelum migrasi, buat cadangan database beserta datanya dan pastikan cadangan dapat dipulihkan.
4. Jika ada `migration_history`, periksa riwayat di klien MySQL. Pilih database aplikasi terlebih dahulu.

```sql
SELECT DATABASE() AS target;
SELECT migration_name, applied_at FROM migration_history ORDER BY migration_name;
```

5. Cocokkan riwayat dengan [daftar file SQL](../database/migrations/). Jika riwayat lengkap sampai 011, hanya `012_commons.sql` yang perlu ditambahkan. Jika ada file yang hilang di tengah riwayat, periksa skema aktual sebelum melanjutkan. Bila riwayat sudah sesuai, jalankan dari root.

```powershell
npm run db:migrate
npm run db:test
```

6. Pastikan migrasi terakhir tercatat dan kedua tabel Commons muncul. Pesan `0 migration baru` normal jika semuanya sudah diterapkan. Jangan menjalankan seed ulang untuk mengaktifkan Commons.
7. Jalankan `npm run dev` atau bangun ulang dan mulai ulang [server terintegrasi](../README.md#production-build). Masuk ke World dan coba Moonlit Commons.

## Peta migrasi

| File | Fungsi yang dapat diperiksa |
| --- | --- |
| 001 sampai 005 | Akun, sesi, cerita, emosi, laporan, publikasi, kenangan dan dukungan |
| 006 dan 007 | Katalog Heartbreak Café dan progres cerita |
| 008 sampai 010 | Topik, perspektif, diskusi dan balasan Midnight Square |
| 011 | My Sanctuary, saldo sumber daya, dekorasi dan penempatan |
| 012 | Karakter, posisi, saldo Luna, penampilan dan inventaris Moonlit Commons |

Migrasi membuat skema. Seed mengisi contoh data. `db:test` hanya membaca status koneksi dan tabel. Tidak satu pun dari ketiga perintah ini dijalankan otomatis oleh `npm run dev` atau `npm start`.

## Database tanpa riwayat

Jika database lama berisi tabel tetapi `migration_history` tidak ada atau kosong, runner berhenti untuk mencegah penerapan ulang SQL. Ini bisa terjadi setelah impor `database/schema.sql`.

- **Data perlu dipertahankan.** Cadangkan database. Pulihkan ke salinan terisolasi, bandingkan tabel, kolom, indeks, constraint dan perubahan data dengan setiap file migrasi. Minta pengelola database menetapkan riwayat awal berdasarkan perubahan yang benar-benar sudah terpasang. Uji pembaruan di salinan sebelum menyentuh database utama.
- **Hanya perlu instalasi lokal bersih.** Gunakan instance MySQL lokal terpisah atau nama database baru yang kosong di `server/.env`. Jalankan [langkah 4](../README.md#4-jalankan-migrasi-dan-periksa-hasilnya). Hindari `db:seed` pada nama alternatif karena file seed dapat memilih `afterhours`.

Jangan menghapus tabel lama atau mengisi riwayat secara spekulatif. Runner mencocokkan nama file dan tidak memeriksa kesetaraan skema.

## Jika migrasi gagal

| Gejala | Tindakan |
| --- | --- |
| `ECONNREFUSED` | Nyalakan MySQL, periksa port, lalu pastikan koneksi TCP lokal tersedia. |
| `Access denied` | Periksa akun, password dan izin pembuatan database, tabel, indeks serta perubahan skema. |
| `Unknown database` pada `db:test` | Pada instalasi baru, jalankan `db:migrate` lebih dahulu. Periksa nama database yang digunakan terminal. |
| Tabel atau kolom sudah ada | Hentikan proses. Periksa file terakhir yang gagal dan riwayatnya. Sebagian DDL bisa sudah berlaku walau nama file belum tercatat. Pulihkan cadangan atau rekonsiliasi skema sebelum mencoba lagi. |
| Hasil migrasi dan daftar tabel berbeda | [Runner](../scripts/migrate-database.cjs) memakai `localhost` dan `DB_PORT`. Aplikasi, seed dan `db:test` memakai `DB_HOST`. Pastikan keduanya menunjuk instance yang sama. |

Untuk MySQL remote, jangan mengandalkan perubahan `DB_HOST` saja. Jalankan migrasi dari lingkungan yang menghubungkan `localhost:DB_PORT` ke instance tujuan yang sudah diverifikasi. Jangan mengeksekusi kumpulan SQL mentah tanpa memeriksa pernyataan `USE` dan riwayat migrasi.

## Diagnosis aplikasi

### Backend gagal menemukan @afterhours/matrix

Deploy folder `shared` sejajar dengan `server` dan `client`. Paket backend memasang `@afterhours/matrix` dari `file:../shared`. Jalankan perintah berikut dari root deployment dalam environment Node.js yang dipakai aplikasi hosting.

```sh
npm --prefix shared ci --include=dev
npm run build:shared
npm --prefix server ci
cd server
node --input-type=module -e "await import('@afterhours/matrix'); console.log('Matrix OK')"
```

Setelah muncul `Matrix OK`, restart aplikasi. Jika hosting menautkan `server/node_modules` ke virtualenv, periksa target `node_modules/@afterhours/matrix` dengan `readlink -f node_modules/@afterhours/matrix` dari folder `server`. Target harus mengarah ke folder `shared` deployment yang berisi `package.json` dan `dist/index.js`. Jika hosting tidak dapat mempertahankan tautan paket lokal, jalankan `npm install --omit=dev --install-links --no-save --package-lock=false` dari folder `server` setelah shared dibangun, lalu ulangi tes import. Perintah ini memasang salinan paket lokal untuk runtime.

Jika build berhenti dengan `tsc: command not found`, ulangi pemasangan dependensi shared dengan `--include=dev`. Opsi ini memasang TypeScript meskipun environment hosting mengabaikan dependensi development secara default. Pastikan build menghasilkan `shared/dist/index.js` sebelum memasang paket server atau merestart aplikasi.

Backend membaca `server/.env` relatif terhadap file aplikasi, sehingga startup dari direktori lain tetap memakai file yang sama. Variabel yang sudah disetel di panel hosting atau process manager lebih diprioritaskan. Jika panel dan file memuat `CLIENT_ORIGIN` yang berbeda, samakan nilainya di panel lalu restart proses backend.

Jika registrasi atau login di deployment publik mengembalikan `403 INVALID_ORIGIN`, atur `CLIENT_ORIGIN` pada environment proses backend ke origin HTTPS yang dibuka pengguna. Untuk `https://afterhours.chikoid.my.id`, gunakan `CLIENT_ORIGIN=https://afterhours.chikoid.my.id` tanpa slash akhir. Mulai ulang backend, lalu coba lagi. Pastikan reverse proxy meneruskan header `Origin` browser. Di DevTools, `GET /api/auth/me` bisa mengembalikan 401 sebelum login.

| Gejala | Pemeriksaan berurutan |
| --- | --- |
| `Cannot find module @afterhours/matrix` | Periksa instalasi paket shared, jalankan `npm run build:shared`, lalu mulai ulang proses. |
| Frontend terbuka, login gagal | Buka `/api/health` pada port backend. Cocokkan `PORT` dengan `VITE_API_URL`. Gunakan hostname yang konsisten untuk browser dan API. |
| Koneksi tidak tersedia | Cocokkan `CLIENT_ORIGIN` dengan origin di bilah alamat. Periksa `VITE_SOCKET_URL` jika diisi. Mulai ulang client dan server setelah perubahan. |
| Commons hanya menampilkan peta | Periksa migrasi 011 dan 012, login kembali jika sesi kedaluwarsa, lalu periksa koneksi WebSocket di DevTools. [Panduan Commons](commons.md#diagnosis-koneksi) menjelaskan indikatornya. |
| Cerita, topik atau katalog kosong | Periksa data awal. Pada database demo baru bernama `afterhours`, ikuti [langkah seed](../README.md#5-isi-data-demo-jika-diperlukan). |
| `Frontend build not found` | Jalankan `npm run build` sebelum memulai Express dengan `SERVE_CLIENT=true`. |
| Smoke test gagal semua | Biarkan server demo berjalan di terminal pertama dan cocokkan `SMOKE_BASE_URL` dengan port serta origin server tersebut. |
