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
- Midnight Square dan ruang diskusi anonim
- Perspective Vector dan Matrix-Driven Discovery
- Perspective Matrix Lens dan Gram Matrix
- Anonymous Discussion Threads dan reporting
- Reflection Journal dan pengelolaan kontribusi pribadi
- Sinkronisasi diskusi secara realtime melalui Socket.IO
- Personal Room dan Decoration Editor
- Room Inventory dan Resource Management
- Resource Production Matrix Engine
- Idle Resource Production dan Collection
- Decoration Transformation Matrix dan Determinan
- Production Matrix Lens
- Realtime Personal Room Synchronization
- Interactive Matrix Dashboard dengan enam modul matematika
- State Transition dan Perspective Simulator
- Resource Production Simulator
- Frontend dan Backend Matrix Verification
- Global Network dan Realtime Connection Status
- Accessibility dan Route Error Handling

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
4. Jalankan `database/migrations/008_midnight_square.sql`.
5. Jalankan `database/migrations/009_square_perspectives.sql`.
6. Jalankan `database/migrations/010_square_threads.sql`.
7. Jalankan `database/migrations/011_personal_rooms.sql`.
8. Jalankan `database/seeds/006_heartbreak_cafe.sql`.
9. Jalankan `database/seeds/008_midnight_square_topics.sql`.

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
- `009_square_perspectives.sql`
- `010_square_threads.sql`
- `011_personal_rooms.sql`

Seluruh file migrasi berada di `database/migrations/`.

Setelah migrasi, jalankan seed Heartbreak Cafe
jika belum tersedia.

Semua migration memiliki seed pendamping pada `database/seeds/` dan dapat
dijalankan ulang secara aman (idempotent) melalui:

```bash
npm run db:seed
```

Runner tersebut memuat seed dalam urutan dependensi dan menggunakan variabel
database serta kredensial yang sama dengan konfigurasi server.

Jangan menjalankan migrasi yang sama berulang kali.

## Menjalankan Aplikasi

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## Pengujian

```bash
npm run validate
```

`validate` mencakup lint/type checking, seluruh unit dan API test,
serta production build. Pengujian database/integration dijalankan terpisah.

### Database Connectivity

```bash
npm run db:test
```

Pastikan variabel database pada `.env` server sudah benar dan database
target tersedia.

### Database Integration Testing

Perintah berikut menyiapkan database khusus `afterhours_test` secara otomatis
(schema, migration, dan seed), lalu menjalankan suite terkait. Database test
di-reset sebelum setiap suite. Konfigurasi MySQL dibaca dari `server/.env`;
akun database harus memiliki hak CREATE/DROP database dan akses TCP ke MySQL.

```powershell
npm --prefix server run test:integration
npm --prefix server run test:story-sessions
npm --prefix server run test:midnight-square
npm --prefix server run test:personal-room
```

#### Midnight Square

Alternatif menjalankan hanya Midnight Square:

```powershell
npm run build:shared

npm --prefix server run test:midnight-square
```

Integration test dijalankan menggunakan database
khusus `afterhours_test` dengan skema yang lengkap.

#### Personal Room

Alternatif menjalankan hanya Personal Room:

```powershell
npm run build:shared

npm --prefix server run test:personal-room
```

Integration testing menggunakan database khusus
`afterhours_test` dengan migration dan seed lengkap.

### Production Build

```bash
npm run build
```

Untuk menjalankan build lokal melalui PowerShell:

```powershell
$env:NODE_ENV="demo"
$env:SERVE_CLIENT="true"
$env:CLIENT_ORIGIN="http://localhost:3001"
$env:PORT="3001"

npm start
```

Aplikasi: http://localhost:3001

### Production Smoke Testing

Jalankan ketika production server sedang aktif:

```bash
npm run test:smoke
```

Jika server dijalankan pada URL lain:

```powershell
$env:SMOKE_BASE_URL="http://localhost:3001"
npm run test:smoke
```

Dokumentasi pengujian:
[Regression Testing](docs/regression-testing.md)

## Dokumentasi

- [Indeks Dokumentasi](docs/README.md)
- [Landing dan Virtual World](docs/landing-world.md)
- [Cerita, Lentera, dan Interaksi](docs/core-features.md)
- [Heartbreak Cafe dan Interactive Story](docs/interactive-story.md)
- [Midnight Square dan Perspective Matrix](docs/midnight-square.md)
- [Personal Room dan Idle Management](docs/personal-room.md)
- [Matrix Dashboard](docs/matrix-dashboard.md)
- [Penerapan Aljabar Matriks](docs/matrix-algebra.md)
- [Regression Testing](docs/regression-testing.md)

## Privasi dan Batasan

Cerita privat tidak dapat diakses pengguna lain. Cerita publik bersifat anonim,
laporan dapat menyembunyikan cerita dari fitur publik, dan pesan dukungan
menggunakan pilihan pesan yang telah ditentukan. AFTERHOURS adalah prototipe
akademik, bukan layanan kesehatan mental profesional.
