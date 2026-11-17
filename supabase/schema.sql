create extension if not exists pgcrypto;

create table if not exists public.travels (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text,
  email text,
  status text not null default 'Aktif',
  created_at timestamptz not null default now()
);

create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  travel_name text,
  agency text not null,
  price bigint not null default 0,
  cashback bigint not null default 0,
  duration integer not null,
  departure text not null,
  city text not null,
  airline text not null,
  hotel_makkah text not null,
  hotel_madinah text not null,
  stars integer not null default 1,
  category text not null default 'Umrah',
  quota integer not null default 0,
  seats integer not null default 0,
  type text not null default 'Umrah',
  image text not null default '',
  description text not null default '',
  status text not null default 'Aktif',
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique,
  pilgrim_name text not null,
  package_name text not null,
  travel_name text,
  amount bigint not null default 0,
  payment_status text not null default 'Belum Bayar',
  status text not null default 'Menunggu',
  source text not null default 'Marketplace',
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_number text not null unique,
  description text,
  amount bigint not null default 0,
  status text not null default 'Menunggu',
  created_at timestamptz not null default now()
);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  category text not null default 'Umum',
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_records (
  id uuid primary key default gen_random_uuid(),
  module text not null,
  name text not null,
  detail text not null,
  status text not null default 'Aktif',
  amount bigint not null default 0 check (amount >= 0),
  category text not null default 'Umum',
  code text,
  travel text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.bookings add column if not exists booking_code text;
alter table public.bookings add column if not exists pilgrim_name text;
alter table public.bookings add column if not exists package_name text;
alter table public.bookings add column if not exists travel_name text;
alter table public.bookings add column if not exists amount bigint not null default 0;
alter table public.bookings add column if not exists payment_status text not null default 'Belum Bayar';
alter table public.bookings add column if not exists status text not null default 'Menunggu';
alter table public.bookings add column if not exists source text not null default 'Marketplace';
alter table public.bookings add column if not exists created_at timestamptz not null default now();

alter table public.packages add column if not exists name text;
alter table public.packages add column if not exists travel_name text;
alter table public.packages add column if not exists agency text;
alter table public.packages add column if not exists price bigint not null default 0;
alter table public.packages add column if not exists cashback bigint not null default 0;
alter table public.packages add column if not exists duration integer not null default 0;
alter table public.packages add column if not exists departure text not null default '';
alter table public.packages add column if not exists city text not null default '';
alter table public.packages add column if not exists airline text not null default '';
alter table public.packages add column if not exists hotel_makkah text not null default '';
alter table public.packages add column if not exists hotel_madinah text not null default '';
alter table public.packages add column if not exists stars integer not null default 1;
alter table public.packages alter column stars set default 1;
alter table public.packages add column if not exists category text not null default 'Umrah';
alter table public.packages add column if not exists quota integer not null default 0;
alter table public.packages add column if not exists seats integer not null default 0;
alter table public.packages add column if not exists type text not null default 'Umrah';
alter table public.packages add column if not exists image text not null default '';
alter table public.packages add column if not exists description text not null default '';
alter table public.packages add column if not exists status text not null default 'Aktif';
alter table public.packages add column if not exists created_at timestamptz not null default now();

create index if not exists admin_records_module_created_at_idx
  on public.admin_records (module, created_at desc);

alter table public.travels enable row level security;
alter table public.packages enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;
alter table public.faqs enable row level security;
alter table public.admin_records enable row level security;

grant usage on schema public to authenticated;
grant select, insert, update, delete
  on public.travels, public.packages, public.bookings, public.payments, public.faqs, public.admin_records
  to authenticated;

drop policy if exists "Admin can manage travels" on public.travels;
drop policy if exists "Admin can manage packages" on public.packages;
drop policy if exists "Admin can manage bookings" on public.bookings;
drop policy if exists "Admin can manage payments" on public.payments;
drop policy if exists "Admin can manage faqs" on public.faqs;
drop policy if exists "Admin can manage admin records" on public.admin_records;
drop policy if exists "Admin role required for travels" on public.travels;
drop policy if exists "Admin role required for packages" on public.packages;
drop policy if exists "Admin role required for bookings" on public.bookings;
drop policy if exists "Admin role required for payments" on public.payments;
drop policy if exists "Admin role required for faqs" on public.faqs;
drop policy if exists "Admin role required for admin records" on public.admin_records;

create policy "Admin role required for travels" on public.travels
  as restrictive for all to public
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin role required for packages" on public.packages
  as restrictive for all to public
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin role required for bookings" on public.bookings
  as restrictive for all to public
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin role required for payments" on public.payments
  as restrictive for all to public
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin role required for faqs" on public.faqs
  as restrictive for all to public
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin role required for admin records" on public.admin_records
  as restrictive for all to public
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can manage travels" on public.travels
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can manage packages" on public.packages
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can manage bookings" on public.bookings
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can manage payments" on public.payments
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can manage faqs" on public.faqs
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can manage admin records" on public.admin_records
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

do $$
declare
  table_name text;
begin
  foreach table_name in array array['travels', 'packages', 'bookings', 'payments', 'faqs', 'admin_records']
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = table_name
    ) then
      execute format('alter publication supabase_realtime add table public.%I', table_name);
    end if;
  end loop;
end
$$;
