# AFTERHOURS — Regression Testing

Dokumentasi ini menjelaskan urutan pengujian yang digunakan untuk memvalidasi
perubahan aplikasi dari development build hingga production smoke testing.

Ikuti [instalasi](../README.md#instalasi) terlebih dahulu. Seluruh contoh dimulai di root repository. Gunakan terminal baru tanpa flag integrasi untuk validasi biasa.

## 1. Automated Validation

```bash
npm run validate
```

Perintah ini menjalankan:

- type checking shared/server;
- ESLint frontend;
- shared matrix tests;
- server unit/API tests;
- frontend tests;
- production build.

## 2. Database Connectivity

```bash
npm run db:test
```

Pastikan `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, dan `DB_NAME`
konfigurasi server sudah benar.

## 3. Database Integration Testing

**Setiap perintah wrapper di bawah menghapus lalu membuat ulang database `afterhours_test`.** Gunakan instance MySQL pengujian yang boleh direset, periksa `DB_HOST` dan `DB_PORT` sebelum menjalankan perintah. Jangan jalankan beberapa suite secara paralel. Akun pengujian memerlukan izin membuat dan menghapus database tersebut.

Jalankan `npm run build:shared` dari root. Pilih satu perintah sesuai fitur yang diuji.

| Suite | Perintah |
| --- | --- |
| Lantern interactions | `npm --prefix server run test:integration` |
| Story sessions | `npm --prefix server run test:story-sessions` |
| Midnight Square | `npm --prefix server run test:midnight-square` |
| Personal Room | `npm --prefix server run test:personal-room` |

[Skrip persiapan](../scripts/run-server-integration.cjs) membaca `server/.env`, memuat skema dasar, migrasi 006 sampai 011, dan seed pengujian. Skrip mengatur nama database beserta flag suite secara otomatis. Skema hasil reset tidak memiliki `migration_history` dan belum mencakup Commons.

### Commons

1. Pastikan `afterhours_test` terpisah dari database aplikasi. Jika perlu membuat ulang database tes yang boleh dihapus, jalankan wrapper Personal Room di atas. Lakukan tahap ini sebelum tes Commons.
2. Untuk database **hasil wrapper**, buka koneksi MySQL khusus tes. Pilih dan verifikasi database berikut sebelum melanjutkan.

```sql
USE afterhours_test;
SELECT DATABASE();
```

3. Jika hasilnya tepat `afterhours_test`, jalankan isi [012_commons.sql](../database/migrations/012_commons.sql) pada koneksi yang sama. File ini tidak mengganti database. Ulangi setelah setiap reset wrapper. Jika database tes sudah disiapkan terpisah hingga 012, cukup pastikan tabel `commons_characters` dan `commons_items` ada. Jangan menjalankan `db:seed` untuk database ini.
4. Di terminal PowerShell baru dari root, jalankan tes terarah. Tutup terminal setelah selesai agar pengaturan tidak terbawa ke server aplikasi.

```powershell
npm run build:shared
$env:DB_NAME = "afterhours_test"
$env:RUN_COMMONS = "1"
Set-Location server
npx --no-install vitest run tests/commons.integration.test.ts
Set-Location ..
```

Tes membuat akun sementara dan memeriksa autentikasi, sinkronisasi gerak, jarak chat, transaksi bersamaan, equipment serta pemulihan karakter. Pastikan hasil tes lulus dan tidak berstatus `skipped`. Lengkapi dengan [uji dua pemain](commons.md#uji-dua-pemain).

## 4. Production Build

```bash
npm run build
```

Untuk menjalankan hasil build pada port 3001:

```powershell
$env:NODE_ENV="demo"
$env:SERVE_CLIENT="true"
$env:CLIENT_ORIGIN="http://localhost:3001"
$env:PORT="3001"

npm start
```

## 5. Production Smoke Testing

Biarkan server demo aktif dan gunakan terminal kedua di root proyek.

```bash
npm run test:smoke
```

Jika server dijalankan pada URL lain, set `SMOKE_BASE_URL` sebelum menjalankan
smoke test, misalnya:

```powershell
$env:SMOKE_BASE_URL="http://localhost:3001"
npm run test:smoke
```

Samakan SMOKE_BASE_URL dengan CLIENT_ORIGIN agar origin handshake Socket.IO cocok.

Smoke test memvalidasi health/API, frontend shell dan routing fallback,
asset production, response 404, autentikasi anonim, security headers,
serta handshake Socket.IO.

## Release Checklist

- `npm run validate` berhasil.
- Database connectivity dan integration suite yang relevan berhasil.
- Production build berhasil dan dapat dilayani pada port 3001.
- Smoke test berhasil.
- Tidak ada error kritis pada browser console.
- API dan Socket.IO berfungsi.
- Ownership dan privacy data diverifikasi.
- Semua Matrix Lens menampilkan hasil yang valid.
- Environment scene dan decoration sprite termuat.
- Karakter Commons dapat bergerak dan chat Sekitar diuji dengan dua akun.

## Known Environment-dependent Tests

Integration suites MySQL tidak dijalankan pada `npm run validate`.
Suite tersebut memerlukan database test aktif dan environment/flag yang sesuai.
