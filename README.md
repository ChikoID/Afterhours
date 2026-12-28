# AFTERHOURS

> Everyone deserves a place to be heard.

AFTERHOURS adalah aplikasi dunia virtual 2D untuk bercerita, mengekspresikan
emosi, dan menemukan dukungan anonim. Visual lentera dan transformasinya
menggunakan Aljabar Matriks sebagai fondasi.

## Kontribusi

- Chiko Maulana Ahmad — 2555301041
- Muhammad Rhazmi — 2555301131

Chirha Production — Teknik Informatika, Politeknik Caltex Riau.

## Fitur Utama

- The Quiet Room, diary privat, dan penerbitan lentera anonim
- Lantern Lake dan emotional discovery
- Matrix Lens serta pratinjau transformasi emosi
- Personal memories dan pesan dukungan anonim
- Pelaporan cerita, Socket.IO realtime, profil, dan autentikasi sesi
- Heartbreak Cafe dan interactive story bercabang
- State Transition Matrix dan State Matrix Lens
- Story Session dengan penyimpanan progres
- Multiple endings dan Story Memory Shelf
- Sinkronisasi progres cerita secara realtime

## Teknologi

- Frontend: React, Vite, TypeScript, Tailwind CSS, Motion, React Router
- Backend: Express.js, TypeScript, MySQL2, Socket.IO
- Database: MySQL/MariaDB
- Pengembangan: npm workspaces/prefix scripts, concurrently, Laragon

## Instalasi

Jalankan dari root repository:

```bash
npm ci
npm --prefix shared ci
npm run build:shared
npm --prefix client ci
npm --prefix server ci
```

Salin `.env.example` pada client/server ke file `.env`, lalu sesuaikan nilai
database dan origin frontend.

## Database

Untuk instalasi baru:

1. Import `database/schema.sql`.
2. Jalankan `database/migrations/006_interactive_stories.sql`.
3. Jalankan `database/migrations/007_story_sessions.sql`.
4. Jalankan `database/seeds/006_heartbreak_cafe.sql`.

Untuk database lama, jalankan migrasi yang belum
diterapkan secara berurutan.

- `001_create_sessions.sql`
- `002_create_stories.sql`
- `003_story_reports.sql`
- `004_lantern_publishing.sql`
- `005_memories_and_support.sql`
- `006_interactive_stories.sql`
- `007_story_sessions.sql`
- `008_midnight_square.sql`

Seluruh file migrasi berada di `database/migrations/`.

Setelah migrasi, jalankan seed Heartbreak Cafe
jika belum tersedia.

Jangan menjalankan migrasi yang sama berulang kali.

## Menjalankan Aplikasi

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## Pengujian

```bash
npm run check
npm test
npm run build
npm run db:test
```

Pengujian unit server menjalankan seluruh test server kecuali test integrasi
database. Test integrasi dijalankan terpisah pada database khusus:

```bash
# PowerShell
$env:DB_NAME="afterhours_test"
npm --prefix server run test:integration
```

Database `afterhours_test` harus sudah dibuat, berisi skema AFTERHOURS yang
sama dengan database aplikasi, dan dapat diakses oleh akun test. Jangan jalankan
test integrasi terhadap database aplikasi.

## Dokumentasi

- [Landing dan Virtual World](docs/landing-world.md)
- [Cerita, Lentera, dan Interaksi](docs/core-features.md)
- [Heartbreak Cafe dan Interactive Story](docs/interactive-story.md)

## Privasi dan Batasan

Cerita privat tidak dapat diakses pengguna lain. Cerita publik bersifat anonim,
laporan dapat menyembunyikan cerita dari fitur publik, dan pesan dukungan
menggunakan pilihan pesan yang telah ditentukan. AFTERHOURS adalah prototipe
akademik, bukan layanan kesehatan mental profesional.
