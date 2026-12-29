-- Policy RLS Multi-Role UmrohQ Platform Admin (admin, operational, finance)
-- Sesuai matriks akses PRD UmrohQ.
-- PENTING:
-- 1. Jalankan di SQL Editor Supabase proyek shgbbwevvislnfqswutc hanya setelah ditinjau.
-- 2. Authorization WAJIB memakai app_metadata.role (bukan user_metadata.role).
-- 3. Menggantikan policy lama yang hanya mengizinkan role = 'admin'.

begin;

-- Helper sederhana berbasis JWT app_metadata.role
create or replace function public.dashboard_role()
returns text
language sql
stable
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '');
$$;

-- Drop policy lama
drop policy if exists "Admin role required for travels" on public.travels;
drop policy if exists "Admin can manage travels" on public.travels;
drop policy if exists "Admin role required for packages" on public.packages;
drop policy if exists "Admin can manage packages" on public.packages;
drop policy if exists "Admin role required for bookings" on public.bookings;
drop policy if exists "Admin can manage bookings" on public.bookings;
drop policy if exists "Admin role required for payments" on public.payments;
drop policy if exists "Admin can manage payments" on public.payments;
drop policy if exists "Admin role required for faqs" on public.faqs;
drop policy if exists "Admin can manage faqs" on public.faqs;
drop policy if exists "Admin role required for admin records" on public.admin_records;
drop policy if exists "Admin can manage admin records" on public.admin_records;

-- TRAVELS: admin full, operational select+update (approve/reject), finance none
create policy "travels_select_rbac" on public.travels
  for select to authenticated
  using (public.dashboard_role() in ('admin', 'operational'));

create policy "travels_insert_rbac" on public.travels
  for insert to authenticated
  with check (public.dashboard_role() = 'admin');

create policy "travels_update_rbac" on public.travels
  for update to authenticated
  using (public.dashboard_role() in ('admin', 'operational'))
  with check (public.dashboard_role() in ('admin', 'operational'));

create policy "travels_delete_rbac" on public.travels
  for delete to authenticated
  using (public.dashboard_role() = 'admin');

-- PACKAGES: admin full, operational & finance select only
create policy "packages_select_rbac" on public.packages
  for select to authenticated
  using (public.dashboard_role() in ('admin', 'operational', 'finance'));

create policy "packages_write_rbac" on public.packages
  for all to authenticated
  using (public.dashboard_role() = 'admin')
  with check (public.dashboard_role() = 'admin');

-- BOOKINGS: admin full, operational & finance select only
create policy "bookings_select_rbac" on public.bookings
  for select to authenticated
  using (public.dashboard_role() in ('admin', 'operational', 'finance'));

create policy "bookings_write_rbac" on public.bookings
  for all to authenticated
  using (public.dashboard_role() = 'admin')
  with check (public.dashboard_role() = 'admin');

-- PAYMENTS: admin & finance full, operational select only
create policy "payments_select_rbac" on public.payments
  for select to authenticated
  using (public.dashboard_role() in ('admin', 'operational', 'finance'));

create policy "payments_write_rbac" on public.payments
  for all to authenticated
  using (public.dashboard_role() in ('admin', 'finance'))
  with check (public.dashboard_role() in ('admin', 'finance'));

-- FAQS: admin & operational full, finance none
create policy "faqs_manage_rbac" on public.faqs
  for all to authenticated
  using (public.dashboard_role() in ('admin', 'operational'))
  with check (public.dashboard_role() in ('admin', 'operational'));

-- ADMIN_RECORDS: dibedakan berdasarkan kolom module sesuai matriks PRD
create policy "admin_records_select_rbac" on public.admin_records
  for select to authenticated
  using (
    public.dashboard_role() = 'admin'
    or (
      public.dashboard_role() = 'operational'
      and module in (
        'Pengajuan Travel', 'Dokumen Legalitas', 'Kelola Custom Domain',
        'Kelola Website Travel', 'Kategori', 'Pertanyaan Agen', 'Hotel',
        'Maskapai', 'Keluhan Pelanggan', 'Ulasan Pengguna', 'Pengguna',
        'Log Aktivitas', 'Saldo Travel', 'Verifikasi Top Up', 'Klaim Cashback'
      )
    )
    or (
      public.dashboard_role() = 'finance'
      and module in (
        'Rekening', 'Saldo Travel', 'Verifikasi Top Up',
        'Klaim Cashback', 'Keluhan Pelanggan', 'Log Aktivitas'
      )
    )
  );

create policy "admin_records_write_rbac" on public.admin_records
  for all to authenticated
  using (
    public.dashboard_role() = 'admin'
    or (
      public.dashboard_role() = 'operational'
      and module in (
        'Pengajuan Travel', 'Dokumen Legalitas', 'Kelola Custom Domain',
        'Kelola Website Travel', 'Keluhan Pelanggan', 'Ulasan Pengguna'
      )
    )
    or (
      public.dashboard_role() = 'finance'
      and module in (
        'Rekening', 'Saldo Travel', 'Verifikasi Top Up', 'Klaim Cashback'
      )
    )
  )
  with check (
    public.dashboard_role() = 'admin'
    or (
      public.dashboard_role() = 'operational'
      and module in (
        'Pengajuan Travel', 'Dokumen Legalitas', 'Kelola Custom Domain',
        'Kelola Website Travel', 'Keluhan Pelanggan', 'Ulasan Pengguna'
      )
    )
    or (
      public.dashboard_role() = 'finance'
      and module in (
        'Rekening', 'Saldo Travel', 'Verifikasi Top Up', 'Klaim Cashback'
      )
    )
  );

commit;
