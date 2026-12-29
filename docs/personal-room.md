# Personal Room & Idle Management

Personal Room merupakan ruang pribadi pengguna yang dapat didekorasi dan menghasilkan resource virtual secara pasif.

## Persiapan dan saldo

1. Ikuti [instalasi database](../README.md#database). Migrasi 011 menyediakan tabel ruangan, inventaris, dekorasi dan penempatan. Seed 011 berisi katalog dekorasi untuk instalasi demo.
2. Buka `/world/quiet-room/sanctuary` setelah login. Kumpulkan hasil produksi untuk menambah saldo Stardust, Moonlight dan Warmth.
3. Setelah migrasi 012, saldo yang sudah dikumpulkan dapat ditukar melalui [toko Moonlit Commons](commons.md#toko-dan-luna). Setiap penukaran mengurangi saldo ruangan dan memperbarui revisinya. Sinkronkan ruangan jika ada perubahan dari tab lain.

## Fitur

- Personal Room Environment
- Decoration Inventory
- Decoration Placement Editor
- Rotation and Scale Transformation
- Idle Resource Production
- Resource Collection
- Production Matrix Lens
- Transformation Matrix Lens
- Realtime Room Synchronization

## Resource Production Matrix

Resource direpresentasikan sebagai vektor:

`R = [Stardust, Moonlight, Warmth]`

Setiap dekorasi memiliki vektor produksi per menit.

Production Matrix `P` dibentuk dari vektor produksi seluruh dekorasi yang dimiliki.

Active Vector `a` menunjukkan dekorasi yang dipasang:

- 1: dekorasi aktif dan terpasang
- 0: dekorasi tidak menghasilkan resource

Produksi per menit dihitung menggunakan:

`r = P x a`

Resource yang dihasilkan:

`q = t x r`

dengan `t` sebagai durasi produksi dalam menit penuh.

Hasil aktual mengikuti batas idle dan kapasitas resource yang ditentukan oleh Matrix Engine.

## Linear Transformation

Transformasi dekorasi menggunakan matriks rotasi dan scaling dua dimensi:

`T = R(theta) x S(s)`

Determinan matriks transformasi menunjukkan faktor perubahan area dari transformasi tersebut.
