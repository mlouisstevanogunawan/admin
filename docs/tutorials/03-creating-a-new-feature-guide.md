# 03. Panduan Membuat Fitur Baru

*Estimasi waktu: 30 menit*

Misal ingin menambahkan halaman baru **`/promotions`** (Kode Voucher):

## 1. Daftarkan Route & Izin RBAC
- Tambah entry di `ROUTE_PERMISSIONS` pada [`config/permissions.ts`](../../config/permissions.ts):
  ```ts
  "/promotions": { admin: "full", operational: "view", finance: "none" },
  ```
- Tambah menu, `SECTION_BY_ROUTE`, dan `TABLE_BY_SECTION` di [`config/navigation.ts`](../../config/navigation.ts). Untuk modul baru tanpa tabel khusus, gunakan `"admin_records"`.

## 2. Buat Komponen Tampilan
Buat file baru di `components/<modul>/<nama>-view.tsx` menggunakan primitif `components/ui/*` dan Tailwind CSS.
- Gunakan `Card`, `Table`, `Input`, `Button`, `Popover`, `Select`, `Switch`, dan `PaginationBar` yang sudah tersedia.
- Gunakan `useAdmin()` di `page.tsx` untuk mengambil data, `openCreateDialog`, `openEditDialog`, `openDetailSheet`, `deleteRecordByRow`, `canWrite`, dan `notify`.

## 3. Daftarkan Thin Route
Buat `app/(dashboard)/promotions/page.tsx`:
- Simpan hanya state lokal pencarian/filter/pagination.
- Render komponen view kamu dan teruskan prop dari `useAdmin()`.

## 4. Perbarui Policy RLS (Jika Pakai Tabel Baru / Modul `admin_records`)
Tambahkan nama `module` baru pada [`supabase/rbac-policies.sql`](../../supabase/rbac-policies.sql) lalu tinjau sebelum dijalankan di Supabase SQL Editor.

## 5. Validasi
```bash
npm run typecheck
npm run build
```
