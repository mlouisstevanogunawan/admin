# UmrahQu Admin

Panel admin responsif berbasis Next.js untuk mengelola operasional perjalanan umrah. Semua data operasional dibaca dan ditulis ke Supabase; tidak ada data demo bawaan.

## Menjalankan lokal

```bash
npm install
cp .env.example .env.local
npm run dev
```

Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` menggunakan URL proyek dan publishable key Supabase. Jangan pernah menaruh `service_role` key atau password database di variabel `NEXT_PUBLIC_*`.

## Menyiapkan Supabase

1. Jalankan isi [`supabase/schema.sql`](./supabase/schema.sql) melalui SQL Editor Supabase. Skrip membuat tabel operasional, policy RLS admin, dan menambahkan tabel ke publikasi Realtime.
2. Buat akun admin melalui Supabase Authentication.
3. Tetapkan `app_metadata.role` menjadi `admin` untuk akun tersebut dari lingkungan tepercaya (Supabase Dashboard atau server admin). Jangan memberi role admin dari browser.
4. Masuk ke panel menggunakan akun admin tadi.

Kebijakan Row Level Security membatasi seluruh tabel pada pengguna terautentikasi yang memiliki claim `app_metadata.role = 'admin'`. Modul yang belum memiliki tabel khusus menggunakan `admin_records` dengan kolom `module` untuk memisahkan jenis data. Set `app_metadata.role` hanya dari lingkungan tepercaya, bukan dari browser.

Setelah SQL berhasil dijalankan dan akun admin disiapkan, login memakai Supabase Auth. Perubahan data pada tabel yang terdaftar di `supabase_realtime` akan ditampilkan tanpa reload. Jika koneksi Realtime terputus sementara, aplikasi mencoba menyambungkan ulang otomatis dan menampilkan statusnya. Tanpa konfigurasi Supabase, aplikasi menampilkan instruksi konfigurasi—bukan data tiruan.

Untuk mengisi travel, paket, dan FAQ dengan konten contoh, jalankan [`supabase/demo-seed.sql`](./supabase/demo-seed.sql) secara terpisah di SQL Editor. Semua record diberi label `DEMO`, FAQ tetap draft, dan tidak ada booking atau pembayaran palsu. Database proyek ini digunakan bersama, jadi record demo juga terlihat oleh aplikasi lain yang memakai tabel yang sama.

Panel mendukung navigasi menu, filter, pagination, ekspor CSV, tambah/edit data, tema terang/gelap, dan tampilan seluler. Statistik serta grafik dihitung dari data Supabase yang tersedia.

## Perintah validasi

```bash
npm run typecheck
npm run build
npm audit --omit=dev
```
