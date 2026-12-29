# UmrahQu Admin Dashboard

Platform manajemen dan operasional internal **UmrahQu** untuk tim **Admin**, **Operational**, dan **Finance**.

Dibangun dengan stack minimal dan bersih: **Next.js 16 (App Router)**, **shadcn/ui**, **Tailwind CSS v4**, serta **Supabase** khusus untuk database, autentikasi, dan Realtime.

---

## Quick Start

Pastikan telah memasang **Node.js 20+** dan **npm**.

```bash
# 1. Pasang dependensi
npm install

# 2. Salin konfigurasi lingkungan
cp .env.example .env.local

# 3. Isi variabel Supabase (jangan gunakan service_role di NEXT_PUBLIC_*)
# NEXT_PUBLIC_SUPABASE_URL=...
# NEXT_PUBLIC_SUPABASE_ANON_KEY=...

# 4. Jalankan server pengembangan
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) dan login menggunakan akun staf yang memiliki claim `app_metadata.role` sesuai peran.

---

## Peran & Hak Akses (RBAC)

Akses dibaca strictly dari **`app_metadata.role`** di Supabase Auth (bukan `user_metadata.role`) dan dipusatkan di [`config/permissions.ts`](./config/permissions.ts).

| Role (`app_metadata.role`) | Tanggung Jawab | Akses Utama |
| :--- | :--- | :--- |
| **`admin`** | Super Admin & Marketplace Admin | Akses penuh seluruh modul & **Konfigurasi Platform** |
| **`operational`** | Operasional & Dukungan | Penuh pada pengajuan/dokumen mitra, komplain, ulasan, FAQ, website & domain; `approve/reject` pada mitra travel; tidak bisa akses **Rekening PT** |
| **`finance`** | Tim Keuangan | Penuh pada transaksi, invoice, deposit, top up, pencairan cashback, dan rekening PT; tidak bisa akses kemitraan, website/domain, master non-paket, atau manajemen pengguna |

---

## Menyiapkan Supabase

Semua skrip SQL tersedia di folder [`supabase/`](./supabase):

1. **[`supabase/schema.sql`](./supabase/schema.sql)** — Membuat tabel operasional inti (`travels`, `packages`, `bookings`, `payments`, `faqs`, `admin_records`), publikasi Realtime, dan policy RLS dasar.
2. **[`supabase/rbac-policies.sql`](./supabase/rbac-policies.sql)** *(opsional, tinjau dulu)* — Menggantikan policy admin tunggal menjadi policy multi-role (`admin`, `operational`, `finance`) berbasis `auth.jwt() -> 'app_metadata' ->> 'role'`.
3. **[`supabase/prd-business-rules.sql`](./supabase/prd-business-rules.sql)** *(opsional, tinjau dulu)* — Menambahkan kolom & enum bisnis PRD pada `public.packages` (`commission_amount`, `commission_deduction_trigger`, `cashback_delivery_method`, `is_shared_to_marketplace`), CHECK constraint integritas komisi/cashback, serta trigger proteksi visibilitas marketplace.
4. **[`supabase/demo-seed.sql`](./supabase/demo-seed.sql)** *(opsional)* — Mengisi contoh travel, paket, dan FAQ berlabel `DEMO`.

Untuk memberikan akses role ke sebuah akun di **Supabase SQL Editor**:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
where email = 'email-staf@domain.com';
```

Ganti `"admin"` dengan `"operational"` atau `"finance"` sesuai kebutuhan.

---

## Skrip Penting (`package.json`)

```bash
npm run dev        # Menjalankan Next.js dev server
npm run build      # Build produksi (Turbopack)
npm run start      # Menjalankan hasil build produksi
npm run typecheck  # Memeriksa validitas tipe TypeScript (tsc --noEmit)
```

---

## Ringkasan Arsitektur & Route

Aplikasi memakai **Next.js App Router** dengan Route Groups (`app/(auth)/` dan `app/(dashboard)/`) untuk URL bersih:

- **Auth:** `/login`, `/reset-password`
- **Dashboard & Pesanan:** `/`, `/analytics`, `/orders-dashboard`, `/bookings`, `/notifications`
- **Keuangan & Deposit:** `/finance`, `/transactions`, `/invoices`, `/finance/bank-accounts`, `/deposits`, `/deposits/topups`, `/withdraws`
- **Kemitraan & Website:** `/travels`, `/travels/registrations`, `/travels/documents`, `/domains`, `/websites`
- **Master Data:** `/packages`, `/categories`, `/agent-questions`, `/hotels`, `/airlines`
- **Dukungan:** `/complaints`, `/reviews`, `/faqs`
- **Administrator & Sistem:** `/users`, `/activity-logs`, `/settings`

Panduan detail struktur folder, aliran data Realtime, RBAC, dan aturan bisnis ada di **[`ARCHITECTURE.md`](./ARCHITECTURE.md)**.

---

## Seri Tutorial Pengembang

- **[Indeks Tutorial & Peta Jalan Onboarding](./docs/tutorials/README.md)**
- [01. Setup Lingkungan Lokal](./docs/tutorials/01-local-environment-setup.md)
- [02. Tur Arsitektur & Codebase](./docs/tutorials/02-architecture-and-codebase-tour.md)
- [03. Panduan Membuat Fitur Baru](./docs/tutorials/03-creating-a-new-feature-guide.md)
- [04. Alur Database & Supabase](./docs/tutorials/04-database-and-supabase-workflow.md)
- [05. Pola Form, Tabel & UI](./docs/tutorials/05-forms-tables-and-ui-patterns.md)
- [06. Troubleshooting & Gotchas](./docs/tutorials/06-troubleshooting-and-gotchas.md)
