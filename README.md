# AFTERHOURS

> Everyone deserves a place to be heard.

AFTERHOURS adalah website interaktif berbasis dunia
virtual 2D yang menggunakan konsep Aljabar Matriks
sebagai fondasi visualisasi emosi dan interaksi sosial.

## Virtual World

- The Quiet Room
- Lantern Lake
- Heartbreak Café
- Midnight Square

## Technology Stack

### Frontend

- React
- Vite
- TypeScript
- Tailwind CSS
- Motion
- React Icons
- React Router

### Backend

- Express.js
- TypeScript
- MySQL2
- MySQL
- Socket.IO
- Dotenv

### Development Tools

- Concurrently
- Laragon
- Git
- GitHub

## Installation

### 1. Install dependencies

Jalankan dari folder utama proyek.

```bash
npm ci
npm --prefix shared ci
npm run build:shared
npm --prefix client ci
npm --prefix server ci
```

### 2. Database

- Jalankan MySQL melalui Laragon.
- Untuk database baru, import `database/schema.sql`.
- Untuk database lama yang dibuat sebelum Lantern Lake, jalankan
  `database/migrations/004_lantern_publishing.sql` satu kali. Migrasi ini
  menambahkan kolom dan tabel yang dibutuhkan API Lantern. Gunakan akun
  database yang memiliki hak `ALTER` dan `CREATE`.
- Buat akun database aplikasi dengan akses ke
  database afterhours.

### 3. Environment variables

Buat file .env pada client dan server berdasarkan
masing-masing file .env.example.

Sesuaikan konfigurasi database dengan akun MySQL
yang digunakan.

### 4. Run Development Server

```bash
npm run dev
```

Frontend:

http://localhost:5173

Backend:

http://localhost:3001

### 5. Testing

```bash
npm run check
npm run build
npm run db:test
```

## Development Roadmap

- [x] Phase 01 - Project Foundation
- [x] Phase 02 — Matrix Engine
- [x] Phase 03 — Landing Page, Authentication & Virtual World
- [ ] Phase 04 — The Quiet Room & Lantern Lake
- [ ] Phase 05 - Lantern Lake & Story Discovery
- [ ] Phase 06 - Social Interaction & Midnight Square
- [ ] Phase 07 - Interactive Story & Idle Management
- [ ] Phase 08 - Testing, Polishing & Release

## Developers

- Chiko
- Rhazmi

Chirha Production

Teknik Informatika
Politeknik Caltex Riau

## Project Status

Project Foundation
