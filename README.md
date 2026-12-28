# AFTERHOURS

### A World for Unspoken Feelings

> Everyone deserves a place to be heard.

<p align="center">
  <img
    src="client/public/assets/world/midnight-world.png"
    alt="AFTERHOURS Virtual World"
    width="100%"
  />
</p>

AFTERHOURS adalah aplikasi web interaktif berbasis dunia virtual 2D
bernuansa malam yang menyediakan ruang untuk bercerita, mengekspresikan
perasaan, menemukan pengalaman serupa, dan membangun interaksi anonim
yang suportif.

Menggabungkan cozy pixel art, interactive storytelling, realtime
communication, dan Aljabar Matriks, AFTERHOURS menghadirkan pengalaman
digital yang tidak berpusat pada followers, popularitas, maupun
kompetisi sosial.

---

## Daftar Isi

- [Tentang Proyek](#tentang-proyek)
- [Tim Pengembang](#tim-pengembang)
- [Virtual World](#virtual-world)
- [Fitur Utama](#fitur-utama)
- [Penerapan Aljabar Matriks](#penerapan-aljabar-matriks)
- [Teknologi](#teknologi)
- [Arsitektur Sistem](#arsitektur-sistem)
- [Struktur Repository](#struktur-repository)
- [Instalasi](#instalasi)
- [Konfigurasi Environment](#konfigurasi-environment)
- [Database](#database)
- [Menjalankan Aplikasi](#menjalankan-aplikasi)
- [Production Build](#production-build)
- [API](#api)
- [Realtime Communication](#realtime-communication)
- [Pengujian](#pengujian)
- [Dokumentasi](#dokumentasi)
- [Privasi dan Batasan](#privasi-dan-batasan)

---

## Tentang Proyek

AFTERHOURS dikembangkan sebagai proyek mata kuliah Aljabar Matriks
Program Studi Teknik Informatika, Politeknik Caltex Riau.

Proyek ini bertujuan menunjukkan bahwa konsep matematika dapat
diterapkan secara langsung sebagai fondasi pengembangan produk
digital yang interaktif, kreatif, dan relevan dengan kehidupan
generasi muda.

Aljabar Matriks bekerja di balik visualisasi dan interaksi sistem,
sedangkan Matrix Dashboard menyediakan lingkungan khusus untuk
mempelajari proses perhitungannya.

## Tim Pengembang

**Chirha Production**

| Nama                | NIM        | Peran               |
| ------------------- | ---------- | ------------------- |
| Chiko Maulana Ahmad | 2555301041 | Fullstack Developer |
| Muhammad Rhazmi     | 2555301131 | Fullstack Developer |

Program Studi Teknik Informatika
Politeknik Caltex Riau

Kedua anggota berkontribusi pada pengembangan frontend, backend,
database, Matrix Engine, integrasi fitur, dan pengujian aplikasi.

## Virtual World

AFTERHOURS terdiri dari beberapa lokasi dengan pengalaman yang berbeda.

| Lokasi          | Deskripsi                                                          |
| --------------- | ------------------------------------------------------------------ |
| The Quiet Room  | Ruang pribadi untuk menulis cerita dan mengekspresikan emosi.      |
| Lantern Lake    | Danau virtual untuk menemukan dan membaca lentera anonim.          |
| Heartbreak Café | Interactive storytelling dengan pilihan dan berbagai akhir cerita. |
| Midnight Square | Ruang diskusi anonim untuk berbagi perspektif.                     |
| My Sanctuary    | Kamar pribadi yang dapat didekorasi dan dikelola.                  |

Selain dunia virtual, aplikasi menyediakan Matrix Dashboard
sebagai pusat visualisasi dan pembelajaran matematika.

### The Quiet Room

- Personal journal
- Emotional expression
- Interactive lantern preview
- Private story management
- Anonymous lantern publishing

### Lantern Lake

- Interactive floating lanterns
- Anonymous stories
- Emotional discovery
- Supportive responses
- Personal memories
- Story reporting
- Realtime synchronization

### Heartbreak Café

- Interactive story catalog
- Branching narrative
- Choice-based progression
- Persistent story sessions
- Multiple endings
- Story Memory Shelf
- Realtime progress synchronization

### Midnight Square

- Anonymous discussions
- Discussion topics
- Replies and threads
- Perspective editor
- Similar perspective discovery
- Reflection journal
- Reporting and moderation

### My Sanctuary

- Personal room
- Decoration inventory
- Decoration placement
- Rotation and scaling
- Resource production
- Idle resource collection
- Realtime room synchronization

## Fitur Utama

### Authentication and Profile

- Registrasi dan login
- Session-based authentication
- Protected routes
- Profile management
- Pixel avatar customization

### Interactive Environment

- Cozy pixel-inspired environment
- World map
- Interactive hotspots
- Responsive navigation
- Visual feedback
- Motion-based animations
- Accessibility support

### Matrix Dashboard

- Interactive mathematics workbench
- Emotion Matrix
- Linear Transformation
- Cosine Similarity
- State Transition Matrix
- Perspective Matrix
- Resource Production Matrix
- Frontend and backend verification

## Penerapan Aljabar Matriks

AFTERHOURS mengimplementasikan konsep Matrix-Driven Emotional World.

Karakteristik visual dan interaksi dunia virtual dihasilkan
melalui operasi matematika yang berjalan pada Matrix Engine.

| Konsep                    | Implementasi                                      | Lokasi                           |
| ------------------------- | ------------------------------------------------- | -------------------------------- |
| Operasi matriks           | Mengubah intensitas emosi menjadi warna RGB       | The Quiet Room                   |
| Transformasi linier       | Rotasi, skala, dan kemiringan objek 2D            | Lentera dan dekorasi             |
| Determinan                | Menghitung faktor perubahan luas objek            | Matrix Dashboard                 |
| Ruang vektor              | Representasi karakteristik emosi dan perspektif   | Lantern Lake dan Midnight Square |
| Cosine similarity         | Menemukan cerita dan perspektif serupa            | Discovery System                 |
| Matriks perubahan keadaan | Menghitung perkembangan state berdasarkan pilihan | Heartbreak Café                  |
| Gram Matrix               | Membandingkan hubungan antarperspektif            | Matrix Dashboard                 |
| Matriks produksi          | Menghitung produksi sumber daya dekorasi          | My Sanctuary                     |

### Matrix Engine

Module matematika ditempatkan pada package bersama:

    shared/

Package tersebut digunakan oleh frontend dan backend agar
perhitungan matematika memiliki implementasi yang konsisten.

### Matrix Dashboard

Matrix Dashboard memungkinkan pengguna mengeksplorasi
input, proses perhitungan, dan hasil visual matematika secara
interaktif tanpa mengganggu pengalaman utama dunia virtual.

## Teknologi

| Layer           | Teknologi               |
| --------------- | ----------------------- |
| Frontend        | React, Vite, TypeScript |
| Styling         | Tailwind CSS            |
| Routing         | React Router            |
| Animation       | Motion                  |
| Icons           | React Icons             |
| Backend         | Express.js, TypeScript  |
| Database        | MySQL / MariaDB         |
| Database Driver | MySQL2                  |
| Realtime        | Socket.IO               |
| Environment     | dotenv                  |
| Development     | Concurrently, Laragon   |
| Testing         | Vitest, Supertest       |
| Version Control | Git dan GitHub          |

## Arsitektur Sistem

```mermaid
flowchart TD
    U[User] --> C[React Client]
    C <-->|REST API| S[Express Server]
    C <-->|Realtime Events| IO[Socket.IO]
    S --> D[(MySQL Database)]
    C --> M[Shared Matrix Engine]
    S --> M
    S --- IO
```

Frontend menangani tampilan, interaksi, dan visualisasi.

Backend menangani autentikasi, validasi, pengelolaan data,
ownership, bisnis aplikasi, dan proses realtime.

Shared Matrix Engine menyediakan fungsi matematika yang
digunakan bersama oleh kedua sisi aplikasi.

## Struktur Repository

```text
Afterhours/
├── client/
│   ├── public/
│   │   └── assets/
│   ├── src/
│   │   ├── components/
│   │   ├── config/
│   │   ├── constants/
│   │   ├── contexts/
│   │   ├── features/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── tests/
│   └── package.json
├── shared/
├── database/
│   ├── migrations/
│   ├── seeds/
│   └── schema.sql
├── docs/
├── package.json
└── README.md
```

## Instalasi

### Prasyarat

- Node.js dan npm yang kompatibel dengan dependencies proyek
- Git
- MySQL atau MariaDB
- Laragon untuk development lokal di Windows

Clone repository:

```bash
git clone https://github.com/ChikoID/Afterhours.git

cd Afterhours
```

Install dependencies:

```bash
npm ci

npm --prefix shared ci
npm run build:shared

npm --prefix client ci
npm --prefix server ci
```

## Konfigurasi Environment

Salin `.env.example` pada client dan server menjadi `.env`.

Melalui PowerShell:

```powershell
Copy-Item client/.env.example client/.env
Copy-Item server/.env.example server/.env
```

Pastikan tidak menimpa konfigurasi lokal yang sudah digunakan.

### Client

```env
VITE_API_URL=http://localhost:3001
```

### Server

```env
NODE_ENV=development
PORT=3001
HOST=127.0.0.1

CLIENT_ORIGIN=http://localhost:5173
SERVE_CLIENT=false

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=afterhours_app
DB_PASSWORD=
DB_NAME=afterhours
```

Sesuaikan kredensial dengan akun MySQL lokal.

Jangan menggunakan konfigurasi contoh sebagai kredensial production.

File `.env` tidak boleh dimasukkan ke repository.

## Database

Aktifkan MySQL melalui Laragon.

Untuk instalasi baru, import `database/schema.sql`.

Lanjutkan dengan migration berikut secara berurutan:

```text
006_interactive_stories.sql
007_story_sessions.sql
008_midnight_square.sql
009_square_perspectives.sql
010_square_threads.sql
011_personal_rooms.sql
```

Migration 001–005 sudah tercakup dalam base schema
untuk instalasi baru.

Untuk database yang sudah ada, jalankan hanya migration
yang belum diterapkan.

Jalankan seed:

```bash
npm run db:seed
```

Periksa koneksi database:

```bash
npm run db:test
```

## Menjalankan Aplikasi

Dari root repository:

```bash
npm run dev
```

| Service        | Address                          |
| -------------- | -------------------------------- |
| React Client   | http://localhost:5173            |
| Express Server | http://localhost:3001            |
| API Health     | http://localhost:3001/api/health |

Frontend dan backend dijalankan bersamaan menggunakan Concurrently.

## Production Build

Jalankan:

```bash
npm run build
```

Hasil build tersedia pada `client/dist`, `server/dist`,
dan output build shared package.

Untuk demonstrasi lokal menggunakan PowerShell:

```powershell
$env:NODE_ENV="demo"
$env:SERVE_CLIENT="true"
$env:CLIENT_ORIGIN="http://localhost:3001"

npm start
```

Aplikasi dapat diakses melalui:

http://localhost:3001

Express akan menyajikan hasil build React, REST API,
dan koneksi Socket.IO melalui satu server.

Mode demo digunakan untuk pengujian lokal melalui HTTP.

Deployment publik memerlukan konfigurasi HTTPS,
environment production, reverse proxy yang mendukung WebSocket,
dan kredensial database yang aman.

## API

Seluruh REST API dikelola melalui central router:

    server/src/routes/index.ts

Base path:

    /api

| Route                    | Fungsi                     |
| ------------------------ | -------------------------- |
| /api/health              | Health check               |
| /api/auth                | Authentication             |
| /api/profile             | User profile               |
| /api/matrix              | Matrix calculation         |
| /api/discovery           | Emotional discovery        |
| /api/stories             | Personal stories           |
| /api/lanterns            | Anonymous lanterns         |
| /api/interactions        | Social interactions        |
| /api/interactive-stories | Story catalog              |
| /api/story-sessions      | Interactive story progress |
| /api/midnight-square     | Anonymous discussions      |
| /api/personal-room       | Personal room management   |

## Realtime Communication

Socket.IO digunakan untuk sinkronisasi:

- Lantern Lake
- Story sessions
- Midnight Square
- Personal Room
- Global connection status

Realtime events melengkapi REST API agar perubahan data
dapat diterima tanpa melakukan reload halaman secara manual.

### Production Smoke Testing

Jalankan production build terlebih dahulu, kemudian:

```bash
npm run test:smoke
```

Pengujian ini mencakup production frontend, API health,
authentication protection, security headers, asset loading,
React Router fallback, dan Socket.IO handshake.

## Pengujian

Static checking:

```bash
npm run check
```

Automated tests:

```bash
npm test
```

Production build:

```bash
npm run build
```

Full project validation:

```bash
npm run validate
```

Integration testing menggunakan database terpisah:

    afterhours_test

Database testing harus memiliki schema, migration,
dan seed yang lengkap.

```powershell
$env:DB_NAME="afterhours_test"
$env:RUN_PHASE05_INTEGRATION="1"
$env:RUN_PHASE06_INTEGRATION="1"
$env:RUN_PHASE07_INTEGRATION="1"

npm --prefix server run test:integration
npm --prefix server run test:story-sessions
npm --prefix server run test:midnight-square
npm --prefix server run test:personal-room

Remove-Item Env:DB_NAME
Remove-Item Env:RUN_PHASE05_INTEGRATION
Remove-Item Env:RUN_PHASE06_INTEGRATION
Remove-Item Env:RUN_PHASE07_INTEGRATION
```

## Dokumentasi

- [Landing Page dan Virtual World](docs/landing-world.md)
- [Stories, Lanterns, dan Interactions](docs/core-features.md)
- [Interactive Story](docs/interactive-story.md)
- [Midnight Square](docs/midnight-square.md)
- [Personal Room](docs/personal-room.md)
- [Matrix Dashboard](docs/matrix-dashboard.md)
- [Penerapan Aljabar Matriks](docs/matrix-algebra.md)
- [Regression Testing](docs/regression-testing.md)

## Privasi dan Batasan

AFTERHOURS dirancang untuk mendukung interaksi anonim
dan penyampaian perasaan tanpa kompetisi popularitas.

Sistem menerapkan autentikasi sesi, validasi input,
pemeriksaan ownership data, pembatasan request tertentu,
serta mekanisme pelaporan konten.

Cerita privat dirancang agar hanya dapat diakses pemiliknya.
Identitas pengguna tidak ditampilkan pada cerita anonim.

AFTERHOURS merupakan prototipe akademik,
bukan layanan kesehatan mental profesional,
layanan konseling, atau layanan penanganan keadaan darurat.

---

<p align="center">
  <strong>AFTERHOURS</strong>
</p>

<p align="center">
  Everyone deserves a place to be heard.
</p>

<p align="center">
  Developed by Chirha Production<br />
  Politeknik Caltex Riau
</p>
