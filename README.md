# Bloom Store - versi perbaikan

Project terdiri dari:
- `bloom_store_js/`: backend Express + MySQL
- `flutter_bloom_store/`: Flutter Web/Desktop

## Penting tentang file rahasia
ZIP ini sengaja tidak menyertakan `.env` atau `ca.pem`.
Jangan membagikan file tersebut. Salin `.env.example` menjadi `.env`,
isi kredensial database sendiri, dan letakkan sertifikat CA Aiven milikmu
sebagai `ca.pem` di folder utama backend.

## Menjalankan backend
1. Buka terminal di folder `bloom_store_js`.
2. Jalankan `npm install`.
3. Salin `.env.example` menjadi `.env`, lalu isi DB_HOST, DB_PORT,
   DB_USER, DB_PASSWORD, DB_NAME, dan JWT_SECRET.
4. Letakkan `ca.pem` milikmu di folder `bloom_store_js`.
5. Jalankan `npm run dev`.
6. Buka `http://localhost:3000`. Harus muncul pesan
   `Bloom Store API berjalan`.

## Menjalankan Flutter Web
1. Buka terminal di folder `flutter_bloom_store`.
2. Jalankan `flutter pub get`.
3. Jalankan `flutter run -d chrome`.
4. Pastikan backend tetap berjalan di port 3000.

Untuk Flutter Web/Desktop lokal, `baseUrl` sudah memakai
`http://localhost:3000/api`. Jika memakai Android Emulator, ubah
menjadi `http://10.0.2.2:3000/api`.

## Yang diperbaiki
- Memisahkan halaman Login dan HomePage agar tidak ada dua `main()`/kelas app.
- Tombol Register dan Login Flutter sekarang memanggil endpoint backend.
- Nomor HP opsional; nilai kosong dikirim sebagai `null`.
- Token JWT hasil autentikasi disimpan sementara selama aplikasi berjalan.
- Menambahkan route backend yang dipanggil oleh `src/index.js` tetapi sebelumnya tidak ada:
  products, orders, payments, dan wishlist.
- Menambahkan CORS untuk Flutter Web di localhost.
- Mengubah warna teks utama menjadi putih agar tidak memakai cream.

## Batasan yang perlu diketahui
- Login dan Register terhubung ke API.
- Tampilan homepage masih memiliki beberapa tombol demo dan kartu produk contoh;
  fitur wishlist, cart, checkout, pembayaran, dan admin belum semuanya
  dihubungkan ke antarmuka Flutter.
- Backend memakai nama kolom camelCase pada sejumlah controller.
  Pastikan skema MySQL Aiven milikmu sama dengan struktur yang dipakai controller.
- Belum dilakukan uji koneksi langsung ke database Aiven karena kredensial
  dan sertifikat privat tidak dimasukkan ke ZIP.

## Catatan database
- File `sql/add-addressId-orders.sql` hanya dijalankan jika kolom `addressId`
  memang belum ada di tabel `orders`.
- File `sql/fix-wishlists.sql` menghapus lalu membuat ulang tabel `wishlists`.
  **Jangan jalankan jika tabel wishlists sudah berisi data** tanpa backup terlebih dahulu.
- `sql/make-admin.sql` hanya diperlukan jika ingin mengubah akun yang sudah
  terdaftar menjadi admin. Ganti email contoh dengan email akun admin milikmu.
