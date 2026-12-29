# Heartbreak Cafe — Interactive Story

Heartbreak Cafe merupakan lokasi virtual AFTERHOURS
yang menyediakan cerita interaktif dengan perkembangan
karakter berdasarkan pilihan pengguna.

## Fitur

- Interactive story notebook
- Branching narrative
- Persistent story sessions
- State transition matrix
- State Matrix Lens
- Multiple endings
- Story Memory Shelf
- Realtime progress synchronization

## Matrix-Driven Narrative State

Keadaan naratif direpresentasikan sebagai vektor tiga dimensi:

S = [Reflection, Connection, Rest]

Initial state The Last Cup:

S0 = [0.5, 0.3, 0.2]

Setiap pilihan menghasilkan matriks transisi berukuran 3 x 3.

Perubahan state dihitung menggunakan:

S_next = T x S_current

Untuk beberapa pilihan berurutan:

S_final = Tn x ... x T2 x T1 x S0

Urutan perkalian matriks harus dipertahankan karena
perkalian matriks tidak selalu bersifat komutatif.

Matrix Lens menampilkan:

- State sebelum memilih
- Matriks transisi
- State setelah memilih
- Riwayat perubahan state
- Komposisi seluruh matriks transisi
- Konsistensi hasil perhitungan

## API Story Session

| Method | Endpoint                                 | Description             |
| ------ | ---------------------------------------- | ----------------------- |
| GET    | /api/story-sessions/by-story/:slug       | Mendapatkan session     |
| POST   | /api/story-sessions/start                | Memulai cerita          |
| POST   | /api/story-sessions/:id/choose           | Memilih pilihan         |
| POST   | /api/story-sessions/:id/restart          | Memulai perjalanan baru |
| GET    | /api/story-sessions/collection           | Mendapatkan koleksi     |
| GET    | /api/story-sessions/collection/:endingId | Detail ending           |

Seluruh endpoint Story Session memerlukan autentikasi.

Mutation menggunakan expectedRevision untuk
mencegah perubahan progres berdasarkan data usang.

## Realtime Synchronization

Namespace Socket.IO:

/story-sessions

Server events:

- story:ready
- story:changed

Socket memerlukan autentikasi session cookie dan origin
frontend yang diizinkan.

Setiap pengguna memiliki room privat berdasarkan user ID.

Event story:changed tidak membawa data naratif.
Client mengambil kembali data terbaru melalui REST API.

Client juga memiliki fallback periodic synchronization
dan refresh ketika window kembali mendapatkan fokus.

## Story Collection

Ending disimpan sebagai snapshot dari perjalanan
yang telah selesai.

Restart membuat runNumber baru tanpa menghapus
snapshot dan riwayat perjalanan sebelumnya.

Collection menggunakan cursor pagination dengan
maksimal 12 completed journeys per halaman.

## Database

- interactive_stories
- interactive_story_nodes
- interactive_story_choices
- interactive_story_sessions
- interactive_story_steps

Migration:

- 006_interactive_stories.sql
- 007_story_sessions.sql

Seed:

- 006_heartbreak_cafe.sql

## Integration Testing

Jalankan [migrasi aplikasi](../README.md#database) agar tabel 006 dan 007 tersedia. Katalog contoh berasal dari seed 006. Untuk tes integrasi, pilih **Story sessions** dalam [panduan pengujian](regression-testing.md#3-database-integration-testing). Wrapper menghapus dan membuat ulang `afterhours_test` serta mengatur flag suite.

Pengujian meliputi:

- Session lifecycle
- Concurrent mutation protection
- Branching narrative
- Matrix consistency
- Historical snapshot preservation
- Cursor pagination
- Collection authorization
- Realtime synchronization
- Socket authentication

## Privacy and Limitations

Progres dan koleksi cerita hanya dapat diakses
oleh pemilik akun.

Narrative state merupakan variabel matematis yang
digunakan dalam mekanisme cerita interaktif.

Nilainya bukan hasil diagnosis atau pengukuran
kesehatan mental pengguna.
