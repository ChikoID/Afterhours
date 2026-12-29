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

**Baru memasang proyek?** Mulai dari [instalasi](#instalasi). Jika aplikasi sudah ada di komputer, ikuti [pembaruan database](docs/installation.md#pembaruan-instalasi-lama) sebelum membuka Moonlit Commons.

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
| Moonlit Commons | Dunia multiplayer dengan gerakan realtime, obrolan dan toko busana. |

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

### Moonlit Commons

Masuk dari World atau menu navigasi untuk bertemu pemain lain di `/world/commons`. Gunakan WASD, panah atau kontrol sentuh untuk bergerak. Pilih chat Dunia atau Sekitar, lalu tukar sumber daya My Sanctuary menjadi Luna untuk membeli busana. [Panduan pemain dan pengujian](docs/commons.md) menjelaskan harga, jarak obrolan, serta penyimpanan karakter.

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
| Database        | MySQL                   |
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

Pilih jalur sesuai kondisi proyek. Semua perintah dijalankan dari root repository yang berisi `package.json`, `client`, `server` dan `shared`. Contoh memakai PowerShell.

| Kondisi | Mulai di sini |
| --- | --- |
| Komputer baru atau database kosong | Ikuti langkah 1 sampai 7 secara berurutan. |
| Sudah pernah menjalankan AFTERHOURS | Ikuti [pembaruan instalasi lama](docs/installation.md#pembaruan-instalasi-lama). |
| Database dibuat dengan impor `schema.sql` | Baca [database tanpa riwayat](docs/installation.md#database-tanpa-riwayat) sebelum menjalankan migrasi. |
| Hanya ingin menjalankan ulang aplikasi yang sudah mutakhir | Nyalakan MySQL lalu lanjut ke [langkah 6](#menjalankan-aplikasi). |

### 1. Siapkan perangkat

Gunakan Git, Node.js 24.15+ pada seri 24 atau Node.js 26, npm dan MySQL 8.0.16+ dengan InnoDB. Laragon opsional untuk menjalankan MySQL lokal. Pastikan layanan MySQL aktif. Periksa versi alat di terminal.

```powershell
git --version
node --version
npm --version
```

Jika repository belum tersedia, jalankan dua perintah berikut. Jika sudah ada, buka terminal di folder proyek yang sudah ada.

```powershell
git clone https://github.com/ChikoID/Afterhours.git
cd Afterhours
```

### 2. Pasang dependensi

Ada empat paket npm dengan lockfile masing-masing. Bangun `shared` sebelum memakai client atau server karena keduanya mengimpor `@afterhours/matrix` dari folder lokal.

```powershell
npm ci
npm --prefix shared ci
npm run build:shared
npm --prefix client ci
npm --prefix server ci
```

Hentikan proses jika salah satu perintah gagal. Pastikan `shared/dist/index.js` sudah terbentuk.

## Konfigurasi Environment

### 3. Buat konfigurasi lokal

Perintah berikut mempertahankan file `.env` yang sudah ada.

```powershell
if (!(Test-Path client/.env)) { Copy-Item client/.env.example client/.env }
if (!(Test-Path server/.env)) { Copy-Item server/.env.example server/.env }
```

Isi `server/.env` sesuai akun MySQL lokal. Akun MySQL harus sudah tersedia dan memiliki izin membuat database serta mengubah tabel pada database tujuan.

```dotenv
NODE_ENV=development
HOST=127.0.0.1
PORT=3001
CLIENT_ORIGIN=http://localhost:5173
SERVE_CLIENT=false
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=afterhours_app
DB_PASSWORD=ganti_dengan_password_mysql
DB_NAME=afterhours
```

Isi `client/.env` sesuai port backend.

```dotenv
VITE_API_URL=http://localhost:3001
```

`VITE_SOCKET_URL` opsional. Kosongkan jika Socket.IO memakai server API yang sama. Jika backend sudah berjalan di port `3000`, pertahankan `PORT=3000` dan gunakan `http://localhost:3000` pada `VITE_API_URL` serta `VITE_SOCKET_URL` jika diisi. Jangan tambahkan `/api`. `CLIENT_ORIGIN` harus sama persis dengan alamat frontend di browser, termasuk protokol dan port, tanpa garis miring akhir.

Jangan commit `.env` atau menyimpan kredensial MySQL di variabel `VITE_*`. Buka terminal baru jika sebelumnya memakai variabel demo atau tes yang dapat menimpa pengaturan file.

## Database

### 4. Jalankan migrasi dan periksa hasilnya

Pastikan `DB_NAME=afterhours` dan targetnya MySQL lokal. Skrip migrasi saat ini terhubung ke `localhost` meskipun `DB_HOST` berbeda. Lihat [panduan database](docs/installation.md) jika MySQL berada di host lain.

```powershell
npm run db:migrate
npm run db:test
```

Runner membuat database jika belum ada, menjalankan file [migrations](database/migrations/) berurutan dari 001 sampai 012 dan mencatat setiap keberhasilan di `migration_history`. **Jangan impor `database/schema.sql` terlebih dahulu.** File tersebut dipakai oleh skrip pengujian lama.

Pastikan daftar tabel memuat `users`, `sessions`, `personal_rooms`, `commons_characters`, `commons_items` dan `migration_history`. `db:test` hanya memeriksa koneksi dan menampilkan tabel. Untuk memastikan versi, jalankan kueri ini di klien MySQL pada database tujuan.

```sql
SELECT DATABASE();
SELECT migration_name, applied_at
FROM migration_history
ORDER BY migration_name DESC
LIMIT 3;
```

Versi terakhir saat ini adalah `012_commons.sql`. Jika proses berhenti, ikuti [diagnosis migrasi](docs/installation.md#jika-migrasi-gagal) sebelum melanjutkan.

### 5. Isi data demo jika diperlukan

Untuk instalasi lokal **baru** bernama `afterhours`, jalankan sekali agar cerita interaktif, topik diskusi, dan katalog dekorasi tersedia.

```powershell
npm run db:seed
```

Seed 001 sampai 011 juga membuat contoh akun, sesi dan konten. Beberapa file memuat `USE afterhours;` dan dapat mengubah data di sana meskipun `DB_NAME` berbeda. **Lewati seed pada database lama, database pengujian, database bernama lain dan produksi.** Commons tidak membutuhkan seed 012. Karakter dibuat saat pemain pertama kali masuk.

## Menjalankan Aplikasi

### 6. Nyalakan frontend dan backend

```powershell
npm run dev
```

Biarkan terminal berjalan. `predev` membangun ulang shared dan `dev` menyalakan Vite serta Express. Perintah ini tidak menjalankan migrasi atau seed.

| Pemeriksaan | Hasil yang diharapkan |
| --- | --- |
| [API health](http://localhost:3001/api/health) | Respons JSON berisi `success: true`. Sesuaikan port jika diubah. |
| [Frontend](http://localhost:5173) | Halaman pembuka dan pilihan ID/EN terlihat. |
| [World](http://localhost:5173/world) | Setelah registrasi dan login, peta dapat dibuka. |
| [Moonlit Commons](http://localhost:5173/world/commons) | Karakter, jumlah pemain aktif, kontrol gerak, obrolan dan toko muncul. |

Gunakan `Ctrl+C` untuk menghentikan mode development. Setelah mengubah `.env`, mulai ulang proses. Jika Vite memilih port lain, perbarui `CLIENT_ORIGIN` sebelum mencoba login.

### 7. Verifikasi instalasi

Di terminal kedua, jalankan `npm run validate` untuk pemeriksaan kode, tes otomatis dan build. Untuk memeriksa sinkronisasi dua pemain, gunakan [skenario Commons](docs/commons.md#uji-dua-pemain). Lihat [pemecahan masalah](docs/installation.md#diagnosis-aplikasi) jika koneksi gagal.

## Production Build

### Demo lokal dari hasil build

Hentikan server development yang memakai port yang sama. Gunakan terminal PowerShell baru di root. Pastikan migrasi selesai sebelum memulai server.

```powershell
npm run build
$env:NODE_ENV = "demo"
$env:SERVE_CLIENT = "true"
$env:HOST = "127.0.0.1"
$env:PORT = "3001"
$env:CLIENT_ORIGIN = "http://localhost:3001"
npm start
```

Buka [demo lokal](http://localhost:3001). Express melayani frontend, API, dan Socket.IO pada satu origin. Jalankan [smoke test](#production-smoke-testing) dari terminal kedua. Setelah selesai, hentikan proses dan tutup terminal demo agar pengaturan sementara tidak terbawa.

### Deployment publik

Gunakan `NODE_ENV=production`, `SERVE_CLIENT=true` untuk mode terintegrasi, dan `CLIENT_ORIGIN` berupa origin HTTPS publik yang tepat. Teruskan koneksi WebSocket pada `/socket.io/` melalui reverse proxy. Pastikan variabel frontend saat build tidak menunjuk server development. Cadangkan data sebelum menerapkan migrasi dan jangan muat data demo. Lihat [batasan server realtime](docs/commons.md).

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
- Moonlit Commons (gerakan, chat, penampilan dan transaksi Luna)

Realtime events melengkapi REST API agar perubahan data
dapat diterima tanpa melakukan reload halaman secara manual.

### Production Smoke Testing

Biarkan [server demo](#production-build) berjalan. Dari terminal kedua di root, jalankan perintah berikut. Sesuaikan `SMOKE_BASE_URL` jika port berubah.

```powershell
$env:SMOKE_BASE_URL = "http://localhost:3001"
npm run test:smoke
```

Targetnya 10 pemeriksaan lulus, termasuk API, frontend, routing dan handshake Socket.IO. Tes ini tidak melakukan login ke Commons.

## Pengujian

| Kebutuhan | Perintah dari root |
| --- | --- |
| Type checking dan lint | `npm run check` |
| Tes shared, API dan client | `npm run test` |
| Build seluruh paket | `npm run build` |
| Jalankan ketiganya secara berurutan | `npm run validate` |

Tes integrasi MySQL memerlukan langkah terpisah. **Wrapper integrasi menghapus lalu membuat ulang `afterhours_test`.** Baca [panduan pengujian](docs/regression-testing.md) sebelum menjalankan suite. Ikuti [langkah khusus Commons](docs/regression-testing.md#commons) untuk migrasi 012 di database pengujian.

## Dokumentasi

- [Indeks dokumentasi](docs/README.md)
- [Pembaruan dan diagnosis database](docs/installation.md)
- [Moonlit Commons](docs/commons.md)
- [Client](client/README.md)
- [Authentication API](docs/api/authentication.md)
- [Landing Page dan Virtual World](docs/landing-world.md)
- [Stories, Lanterns, dan Interactions](docs/core-features.md)
- [Interactive Story](docs/interactive-story.md)
- [Midnight Square](docs/midnight-square.md)
- [Personal Room](docs/personal-room.md)
- [Matrix Dashboard](docs/matrix-dashboard.md)
- [Penerapan Aljabar Matriks](docs/matrix-algebra.md)
- [Regression Testing](docs/regression-testing.md)

## Privasi dan Batasan

Di Moonlit Commons, nama pengguna terlihat bersama karakter dan pesan. Chat tidak disimpan di MySQL.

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
