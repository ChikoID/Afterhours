# Midnight Square

Midnight Square merupakan ruang diskusi anonim di dunia
virtual AFTERHOURS.

Pengguna dapat menyampaikan pendapat, membaca perspektif
pengguna lain, memberikan balasan, dan mengelola
kontribusi pribadi mereka.

## Fitur

- Interactive environment dan hotspots.
- Discussion Board.
- Anonymous Composer.
- Anonymous Discussion Threads.
- Perspective Vector Editor.
- Perspective Discovery.
- Perspective Matrix Lens.
- Reflection Journal.
- Reporting dan moderation.
- Realtime synchronization.

## Perspective Matrix Engine

Setiap perspektif direpresentasikan sebagai vektor
berdimensi empat:

p = [empathy, logic, reflection, action]

Setiap elemen bernilai antara 0 dan 1.
Vektor nol tidak dapat digunakan dalam cosine similarity.

### Normalisasi

u = p / ||p||

### Perspective Discovery

Kandidat perspektif direpresentasikan sebagai
kolom-kolom dalam matriks U berukuran 4 x n.

S = q̂ᵀ x U

Hasil perkalian matriks menghasilkan nilai similarity
untuk setiap kandidat.

Sistem mengambil maksimal 200 kandidat terbaru dan
menampilkan maksimal enam hasil dengan similarity
minimal 0.7.

Posting milik sendiri, posting tidak visible, posting
tanpa vektor, dan posting dari topik tidak aktif
tidak menjadi kandidat.

### Perspective Matrix Lens

P = [q p]

U = normalized(P)

G = Uᵀ x U

Gram matrix berukuran 2 x 2.

Elemen di luar diagonal menunjukkan cosine similarity
antara vektor referensi dan kandidat.

Similarity mengukur kesamaan vektor, bukan menentukan
kualitas maupun kebenaran suatu pendapat.

## API

Seluruh endpoint menggunakan central API router.

Base URL:

/api/midnight-square

| Method | Endpoint                               | Kegunaan             |
| ------ | -------------------------------------- | -------------------- |
| GET    | /topics                                | Daftar topik aktif   |
| GET    | /posts                                 | Discussion Board     |
| POST   | /posts                                 | Publikasi anonim     |
| GET    | /posts/:postId/replies                 | Membaca thread       |
| POST   | /posts/:postId/replies                 | Membuat balasan      |
| POST   | /posts/:postId/report                  | Melaporkan posting   |
| POST   | /posts/:postId/replies/:replyId/report | Melaporkan balasan   |
| POST   | /perspectives/discover                 | Pencarian perspektif |
| GET    | /contributions                         | Kontribusi pribadi   |
| DELETE | /contributions/:kind/:id               | Menarik kontribusi   |

Seluruh endpoint Midnight Square membutuhkan
autentikasi session.

## Realtime

Namespace:

/midnight-square

Server events:

- square:ready
- square:changed

Event square:changed membawa salah satu scope:

- posts
- replies

Client mengambil kembali data melalui API.

Tidak ada user ID, isi posting, atau data jurnal
pribadi yang dikirim dalam payload realtime.

Session penerima diperiksa kembali sebelum broadcast.

Client menggunakan sinkronisasi periodik setiap
20 detik serta refresh ketika window kembali fokus.

## Privacy dan Moderation

Identitas penulis tidak ditampilkan melalui API publik.

Reflection Journal hanya tersedia bagi pemilik akun.

Kontribusi yang ditarik menggunakan mekanisme soft delete.

Status hidden dan deleted tidak dapat diakses
melalui Discussion Board maupun Perspective Discovery.

Laporan disimpan untuk ditinjau dan tidak otomatis
menyembunyikan kontribusi.

Moderation dilakukan melalui database pada versi
prototipe ini.

## Database

Migration:

- 008_midnight_square.sql
- 009_square_perspectives.sql
- 010_square_threads.sql

Seed:

- 008_midnight_square_topics.sql

## Testing

Untuk instalasi aplikasi, ikuti [langkah database](../README.md#database). Migrasi 008 sampai 010 menyiapkan struktur diskusi. Seed 008 menyediakan topik, sedangkan seed 009 dan 010 menyediakan contoh kontribusi.

Untuk tes integrasi, pilih **Midnight Square** di [panduan pengujian](regression-testing.md#3-database-integration-testing). Wrapper menghapus dan membuat ulang `afterhours_test`. Gunakan instance tes terpisah.

Frontend testing:

```powershell
npm --prefix client run test
```

Regression testing:

```powershell
npm run check
npm test
npm run build
```

## Current Limitations

- Belum memiliki moderation dashboard.
- Laporan masih memerlukan peninjauan manual.
- Kontribusi yang ditarik belum memiliki fitur restore.
- Realtime saat ini dirancang untuk satu server instance.
- AFTERHOURS merupakan prototipe akademik,
  bukan layanan kesehatan mental profesional.
