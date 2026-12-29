# Landing dan Virtual World

## Kontribusi

### Chiko Maulana Ahmad — 2555301041

- Landing page dan identitas visual
- Backend autentikasi
- Manajemen sesi MySQL
- UI autentikasi
- Auth context
- Protected routes

### Muhammad Rhazmi — 2555301131

- Peta virtual world
- Hotspot interaktif
- Profil pengguna
- Pixel avatar
- Pengaturan profil
- Pengujian integrasi dan dokumentasi

## Fitur

- Landing page responsif
- Empat hotspot di peta utama, dengan akses tambahan ke [My Sanctuary](personal-room.md) dan [Moonlit Commons](commons.md) dari World
- Pilihan bahasa ID/EN tersimpan di browser
- [Panduan instalasi](../README.md#instalasi) dan [diagnosis koneksi](installation.md#diagnosis-aplikasi)
- Registrasi dan login berbasis username
- Logout dan session persisten
- Pengaturan profil pengguna
- Pixel art avatar
- Protected dan guest routes
- Auth context global

## Konsep Matriks

- Representasi avatar pixel 8 x 8
- Transformasi RGB emosi
- Transformasi linier lentera
- Determinan
- Cosine similarity

## Pengujian

Area landing dan virtual world mencakup pengujian regresi autentikasi,
responsivitas, navigasi, dan profil. Jalankan pemeriksaan utama dari root:

```bash
npm run check
npm test
npm run build
```
