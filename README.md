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

## Phase 04 — The Quiet Room & Lantern Lake

AFTERHOURS is an interactive emotional world
powered by matrix algebra.

### Main Features

- Private story journal
- Emotion intensity controls
- Matrix-driven emotional lanterns
- Anonymous story publishing
- Interactive Lantern Lake
- Realtime Socket.IO updates
- Emotional discovery using cosine similarity
- Interactive Matrix Lens
- Personal memories
- Anonymous supportive responses
- Story reporting and withdrawal

### Matrix Algebra Implementation

| Concept               | Implementation                      |
| --------------------- | ----------------------------------- |
| Matrix Multiplication | Emotion-to-RGB conversion           |
| Vector Normalization  | Emotional color proportions         |
| Linear Transformation | Lantern scaling, rotation and shear |
| Determinant           | Area transformation                 |
| Vector Spaces         | Emotional story representation      |
| Cosine Similarity     | Emotional discovery                 |

### Testing

Run the standard project checks:

npm run check
npm test
npm run build
npm run db:test

Phase 04 database integration tests require
a separate MySQL database named afterhours_test
and RUN_PHASE04_INTEGRATION=1.

Never use the main application database
for automated integration testing.

### Privacy & Safety

Stories are private by default.

Published stories are anonymous to other users.
Bookmark collections and received supportive
responses are accessible only through an
authenticated session.

Reported stories are hidden from public features.
Supportive responses use predefined messages.

AFTERHOURS is an academic prototype.
It is not a professional mental health service.

Production-ready moderation and additional
privacy safeguards are required before
opening the platform to the general public.

## Contributors

| Contributor | Phase 04 Responsibilities                                                       |
| ----------- | ------------------------------------------------------------------------------- |
| Chiko       | Story CRUD, Emotion Engine, Anonymous Publishing, Memories, Supportive Response |
| Rhazmi      | Quiet Room, Lantern Lake, Emotional Discovery, Matrix Lens, Integration Testing |

Both contributors participate in frontend,
backend, database integration and testing.
