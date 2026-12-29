# Matrix Dashboard

Matrix Dashboard merupakan ruang eksplorasi matematika
interaktif untuk memperlihatkan penerapan Aljabar Matriks
pada dunia virtual AFTERHOURS.

## Route

`/matrix-dashboard`

## Mathematical Modules

| Modul                | Konsep                             | Formula           |
| -------------------- | ---------------------------------- | ----------------- |
| Emotion Matrix       | Perkalian matriks                  | C = Me            |
| Transformation       | Transformasi linier dan determinan | v' = Tv           |
| Emotional Similarity | Ruang vektor                       | Cosine similarity |
| State Transition     | Matriks transisi keadaan           | s' = Ts           |
| Perspective Matrix   | Gram Matrix                        | G = UᵀU           |
| Resource Production  | Matriks produksi                   | r = Pa            |

## API Endpoints

| Method | Endpoint                              |
| ------ | ------------------------------------- |
| GET    | /api/matrix/modules                   |
| POST   | /api/matrix/emotion                   |
| POST   | /api/matrix/transformation            |
| POST   | /api/matrix/similarity                |
| POST   | /api/matrix/state-transition          |
| POST   | /api/matrix/perspective               |
| GET    | /api/personal-room/catalog            |
| POST   | /api/personal-room/production/preview |

Seluruh endpoint menggunakan central API router.

Endpoint Personal Room membutuhkan autentikasi.

## Shared Matrix Engine

Frontend dan backend menggunakan package lokal
`@afterhours/matrix` sehingga logika matematika tidak
perlu diduplikasi.

- Client: simulasi dan visualisasi interaktif.
- Server: validasi input dan perhitungan API.
- Shared: operasi matematika dan tipe data.

## Matrix Verification

State Transition, Perspective dan Resource Production
menyediakan verifikasi hasil frontend terhadap hasil API.

Verifikasi sebelumnya disembunyikan ketika input berubah.
Simulasi produksi tidak mengubah saldo, inventaris,
revision maupun placement pengguna.

## Accessibility

- Keyboard navigation.
- Focus indicator.
- Reduced motion.
- Screen reader labels.
- Scrollable matrix tables.
- Global connection notice.
- Route error boundary.

## Testing

Jalankan dari root repository:

```bash
npm run validate
```

Untuk katalog dekorasi pada simulasi produksi, periksa migrasi 011 dan ketersediaan data katalog. Ikuti [instalasi database](../README.md#database) atau [pengujian integrasi](regression-testing.md#3-database-integration-testing) sesuai kebutuhan.

## Contributors

- Chiko: Dashboard integration, similarity, resource
  production dan integration testing.
- Rhazmi: Emotion, transformation, state transition,
  perspective, accessibility dan finalisasi.
