# Personal Room & Idle Management

Personal Room merupakan ruang pribadi pengguna yang dapat didekorasi dan menghasilkan resource virtual secara pasif.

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
