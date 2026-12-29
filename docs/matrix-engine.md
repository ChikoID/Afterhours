# AFTERHOURS Matrix Engine

## Overview

Matrix Engine merupakan modul matematika bersama
yang digunakan oleh frontend React dan backend Express.

Package:

@afterhours/matrix

## 1. Matrix Operations

Operasi matriks digunakan sebagai fondasi seluruh
perhitungan warna dan transformasi objek.

Fungsi:

- getMatrixShape
- addMatrices
- multiplyMatrices
- transposeMatrix

## 2. Emotion Engine

Vektor emosi memiliki empat dimensi:

E = [sadness, anxiety, hope, calmness]

Normalisasi:

E_normalized = E / sum(E)

Matriks warna:

| RGB   | Sadness | Anxiety | Hope | Calmness |
| ----- | ------: | ------: | ---: | -------: |
| Red   |      85 |     172 |  255 |       85 |
| Green |     105 |      90 |  183 |      205 |
| Blue  |     230 |     215 |   90 |      174 |

RGB = C x E_normalized

Vektor nol menghasilkan warna netral #F4D5A0.

## 3. Linear Transformation

Transformasi gabungan:

T = R x H x S

S = Scaling
H = Shear
R = Rotation

Transformasi titik:

P_new = T x P_original

Transformasi objek dilakukan melalui perkalian
matriks, bukan hanya manipulasi visual CSS.

## 4. Determinant

Untuk matriks 2 x 2:

det(T) = ad - bc

Luas baru:

Area_new = |det(T)| x Area_original

## 5. Vector Space

Cosine similarity:

similarity = dot(u, v) / (norm(u) x norm(v))

Vektor nol menghasilkan similarity null.

Cerita dengan similarity tidak terdefinisi tidak
dimasukkan ke dalam rekomendasi.

## 6. Emotion Transformation Mapping

- scaleX = 1 + 0.5 x hope
- scaleY = 1 + 0.5 x sadness
- rotation = 20 x (anxiety - calmness)
- shearX = 0.35 x (anxiety - calmness)

Mapping tersebut merupakan aturan visual
rancangan pengembang, bukan model psikologis.

## 7. API Endpoints

- POST /api/matrix/emotion
- POST /api/matrix/transformation
- POST /api/matrix/similarity
- POST /api/discovery/stories

## 8. Testing

Jalankan dari root setelah [pemasangan dependensi](../README.md#2-pasang-dependensi). Jika menjalankan suite API secara terpisah setelah mengubah shared, jalankan `npm run build:shared` dahulu agar server membaca hasil terbaru.

```bash
npm test
npm run test:matrix
npm run test:api
```

API integration tests menggunakan database mock.
Pengujian database sebenarnya dilakukan terpisah.

## 9. Limitations

- Emotion Engine menggunakan empat dimensi.
- Transformasi objek menggunakan matriks 2 x 2.
- Discovery membandingkan maksimal 200 kandidat publik.
- Discovery menampilkan maksimal 10 hasil.
- Similarity bukan ukuran kondisi psikologis.
- Matrix Laboratory hanya tersedia saat development.
