# Moonlit Commons

[Instalasi](../README.md#instalasi) · [Pembaruan](installation.md) · [Pengujian](regression-testing.md#commons)

## Masuk ke dunia

1. Pastikan migrasi 011 dan 012 sudah tercatat. Jalankan `npm run db:test` dari root dan cari `personal_rooms`, `commons_characters` serta `commons_items`.
2. Jalankan `npm run dev`. Daftar atau masuk, kemudian buka **World → Moonlit Commons** atau `/world/commons`.
3. Periksa karakter, jumlah pemain aktif, tombol arah, tab obrolan dan toko. **Nama pengguna terlihat oleh pemain lain** di lokasi ini.
4. Ketuk tombol panah atau WASD untuk berjalan. Tahan arah untuk berlari setelah sekitar 450 ms. Gunakan Shift bersama arah untuk langsung berlari. Pada layar sentuh, tahan tombol arah dan geser untuk membelok.

Server memvalidasi satu langkah per petak dan menolak gerak menembus pohon, lampu, kolam atau batas peta. Client menginterpolasi posisi yang dikonfirmasi server dengan `requestAnimationFrame` untuk karakter sendiri dan pemain lain. Mode gerakan terbatas mengurangi ayunan dan pantulan. Perangkat dengan sedikit inti CPU atau banyak pemain memakai frekuensi gambar yang lebih rendah.

## Uji dua pemain

1. Masuk dengan akun berbeda di dua profil browser. Koneksi terbaru mengambil alih karakter jika akun yang sama dibuka dua kali.
2. Gerakkan pemain pertama. Pastikan pemain kedua melihat perubahan posisi. Coba berjalan ke kolam untuk memeriksa tabrakan.
3. Kirim pesan **Sekitar** dalam radius lima petak. Menjauh lebih dari lima petak dan kirim lagi. Hanya pemain dalam radius Euclidean itu yang menerima pesan. **Dunia** menjangkau semua pemain yang terhubung ke Commons.
4. Tunggu sekitar satu detik antara pesan. Panjang maksimum 180 karakter. Client menyimpan maksimal 60 pesan selama halaman terbuka. Riwayat obrolan tidak disimpan di MySQL.
5. Uji toko hanya dengan akun demo. Ganti warna kulit, beli item, lalu pilih **Pakai**. Periksa perubahan di browser kedua dan muat ulang halaman untuk memeriksa persistensi.

## Toko dan Luna

Satu penukaran menggunakan **satu** dari tiga pilihan berikut dari saldo [My Sanctuary](personal-room.md).

| Biaya per klik | Kredit |
| --- | --- |
| 5 Stardust | 1 Luna |
| 2 Moonlight | 1 Luna |
| 1 Warmth | 1 Luna |

Contoh pembelian kupluk seharga 4 Luna dari saldo nol memerlukan empat penukaran masing-masing 5 Stardust, total 20 Stardust. Penukaran bersifat final. Kumpulkan hasil produksi di My Sanctuary terlebih dahulu jika saldo belum cukup.

Harga dan slot tersedia di [shared/src/commons.ts](../shared/src/commons.ts). Server mengunci baris ruangan dan karakter dalam transaksi, memeriksa revisi, saldo dan kepemilikan, lalu menyimpan perubahan. Rute ini menggunakan Socket.IO namespace `/commons`. Posisi disimpan setiap 10 detik jika berubah dan saat koneksi berakhir. Jika proses server berhenti mendadak, beberapa langkah terakhir dapat hilang. Daftar pemain aktif berada dalam memori satu proses server.

## Diagnosis koneksi

- Peta juga tampil saat offline. Pastikan karakter dan jumlah pemain aktif terlihat untuk mengonfirmasi koneksi.
- Jika karakter gagal dimuat, periksa [riwayat migrasi](installation.md#pembaruan-instalasi-lama). Client mencoba lagi setelah lima detik untuk kegagalan pemuatan karakter.
- Jika sesi ditolak, cocokkan `CLIENT_ORIGIN` dengan alamat browser, lalu masuk ulang. Koneksi menggunakan cookie `afterhours.sid`.
- Di DevTools → Network → WS, periksa upgrade WebSocket `/socket.io/` dengan status 101 dan pesan `welcome` di namespace `/commons`. Status global terhubung saja belum memastikan karakter berhasil dimuat.
- Pada build terintegrasi, Commons memakai origin halaman. Reverse proxy harus meneruskan WebSocket. Ikuti [diagnosis aplikasi](installation.md#diagnosis-aplikasi) bila koneksi tetap gagal.
