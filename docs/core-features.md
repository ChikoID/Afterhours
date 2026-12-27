# Cerita, Lentera, dan Interaksi

## Kontribusi

- Chiko Maulana Ahmad — 2555301041: story CRUD, emotion engine,
  penerbitan anonim, memories, dan pesan dukungan.
- Muhammad Rhazmi — 2555301131: Quiet Room, Lantern Lake, emotional
  discovery, Matrix Lens, pengujian integrasi, dan dokumentasi.

Kedua kontributor berpartisipasi lintas frontend, backend, database, dan testing.

## Ruang Lingkup Sistem

1. Penyimpanan dan CRUD cerita
2. Quiet Room dan editor cerita
3. Kontrol intensitas emosi dan generator lentera
4. Lantern Lake
5. Penerbitan anonim dan realtime
6. Emotional Discovery dan Matrix Lens
7. Personal Memories dan dukungan anonim
8. Pelaporan cerita dan pengujian

## Struktur Database

- stories
- story_emotions
- story_reports
- story_memories
- story_supports

## Socket.IO

Namespace: `/lanterns`

Event server ke client:

- lantern:released
- lantern:changed
- support:received

Notifikasi dukungan hanya dikirim ke room pemilik cerita. Event tidak memuat
isi cerita, identitas pengirim, atau token session.

## Pengujian Integrasi

Coverage integrasi berada di
`server/tests/lantern-interactions.integration.test.ts` dan dijalankan terhadap
database khusus `afterhours_test`, bukan database aplikasi.

```bash
npm test
npm --prefix server run test:integration
```

## Batasan

- Discovery mengevaluasi maksimal 200 cerita terbaru.
- Laporan menyembunyikan cerita dari fitur publik.
- Dashboard moderator belum tersedia.
- Penerbitan dinonaktifkan di production.
- Pesan dukungan menggunakan pilihan yang sudah ditentukan.
- Sistem merupakan prototipe akademik.
