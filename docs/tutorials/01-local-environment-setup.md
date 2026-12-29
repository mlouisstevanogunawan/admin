# 01. Setup Lingkungan Lokal

*Estimasi waktu: 15 menit*

## Prasyarat
- **Node.js 20+** dan **npm**
- Akses ke proyek **Supabase** (URL & publishable/anon key)

## Langkah Setup

```bash
# 1. Pasang dependensi
npm install

# 2. Salin file konfigurasi lingkungan
cp .env.example .env.local
```

Isi `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable-atau-anon-key>
```

> **Penting:** Jangan pernah menaruh `service_role` key atau password database Postgres di variabel `NEXT_PUBLIC_*`.

## Siapkan Akun Staf di Supabase
1. Pastikan tabel operasional sudah tersedia dengan menjalankan [`supabase/schema.sql`](../../supabase/schema.sql) di SQL Editor Supabase.
2. Buat akun di **Authentication → Users → Add user** (centang **Auto Confirm User**).
3. Berikan role pada `raw_app_meta_data` (`admin`, `operational`, atau `finance`):
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
   where email = 'email-staf@domain.com';
   ```

## Jalankan Server Pengembangan

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) dan login di `/login`.
