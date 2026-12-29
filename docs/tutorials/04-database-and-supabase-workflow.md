# 04. Alur Database & Supabase

*Estimasi waktu: 20 menit*

Proyek ini menggunakan **`@supabase/supabase-js`** secara langsung (tanpa Drizzle ORM) agar dependensi tetap ringan dan minimal.

## Skrip SQL di `supabase/`

| File | Fungsi |
| :--- | :--- |
| [`schema.sql`](../../supabase/schema.sql) | Skema inti (`travels`, `packages`, `bookings`, `payments`, `faqs`, `admin_records`), publikasi Realtime, dan RLS dasar. |
| [`rbac-policies.sql`](../../supabase/rbac-policies.sql) | Policy RLS multi-role (`admin`, `operational`, `finance`) berbasis `auth.jwt() -> 'app_metadata' ->> 'role'`. |
| [`prd-business-rules.sql`](../../supabase/prd-business-rules.sql) | Enum & kolom komisi/cashback pada `packages`, CHECK constraint finansial, dan trigger proteksi `is_shared_to_marketplace`. |
| [`demo-seed.sql`](../../supabase/demo-seed.sql) | Data contoh berlabel `DEMO`. |

## Aturan Penting Keamanan Supabase
- **Wajib** aktifkan RLS pada seluruh tabel di schema `public`.
- **Jangan pernah** memakai `user_metadata` untuk otorisasi/RLS — selalu gunakan **`app_metadata.role`**.
- **Jangan** membuat dompet internal jamaah (`wallets` / `wallet_transactions`); lihat keputusan *ADR Non-Custodial* di [`ARCHITECTURE.md`](../../ARCHITECTURE.md).

## Alur CRUD & Realtime
- Mapping baris database → `Row` UI serta operasi `writeRecord`, `deleteRecord`, `updateRecordStatus`, dan `validatePackageDetails` berada di [`lib/records.ts`](../../lib/records.ts).
- Langganan Realtime dengan *exponential backoff* otomatis dikelola oleh [`hooks/use-admin-data.ts`](../../hooks/use-admin-data.ts) untuk 6 tabel: `bookings`, `packages`, `travels`, `payments`, `faqs`, `admin_records`.
