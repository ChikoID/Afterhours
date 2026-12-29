# AFTERHOURS Client

Frontend memakai React, TypeScript, Tailwind CSS, Vite dan Socket.IO. Jalankan perintah berikut dari **root repository**, satu tingkat di atas folder ini.

## Pertama kali

1. Ikuti [instalasi root](../README.md#instalasi) untuk memasang empat paket npm dan membangun shared.
2. Siapkan [kedua file environment](../README.md#konfigurasi-environment). Untuk backend contoh di port 3001, isi `client/.env` dengan `VITE_API_URL=http://localhost:3001`. `VITE_SOCKET_URL` opsional jika alamat sama. Simpan kredensial MySQL hanya di server.
3. Jalankan [migrasi database](../README.md#database) sebelum menyalakan aplikasi. Untuk instalasi lama, gunakan [panduan pembaruan](../docs/installation.md#pembaruan-instalasi-lama).
4. Jalankan `npm run dev` lalu buka [localhost:5173](http://localhost:5173). Akses halaman terproteksi membutuhkan backend dan sesi login.

## Saat mengembangkan frontend

Jika backend sudah berjalan di terminal terpisah, jalankan dua perintah berikut. Bangun ulang shared setelah mengubah modul di dalamnya.

```powershell
npm run build:shared
npm run dev:client
```

| Tujuan | Perintah dari root |
| --- | --- |
| Lint | `npm --prefix client run lint` |
| Tes komponen | `npm --prefix client run test` |
| Build frontend | `npm --prefix client run build` |
| Build semua paket | `npm run build` |

## Pemeriksaan di browser

- Pastikan pilihan ID/EN bertahan setelah reload. Lihat `src/i18n` untuk kamus, provider dan pengujian.
- Buka [World](../docs/landing-world.md) setelah login, lalu coba [Moonlit Commons](../docs/commons.md) dengan dua akun.
- Jika origin atau port berubah, mulai ulang Vite dan Express. Lihat [diagnosis](../docs/installation.md#diagnosis-aplikasi).
