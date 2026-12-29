-- Penyelarasan aturan bisnis Paket Umrah & Finansial sesuai PRD UmrohQ.
-- Tinjau terlebih dahulu sebelum dijalankan di SQL Editor Supabase.

begin;

-- Tambah enum sesuai PRD bila belum ada
do $$
begin
  if not exists (select 1 from pg_type where typname = 'commission_deduction_trigger') then
    create type public.commission_deduction_trigger as enum ('on_paid', 'on_departure');
  end if;
  if not exists (select 1 from pg_type where typname = 'cashback_delivery_method') then
    create type public.cashback_delivery_method as enum ('cash', 'bank_transfer');
  end if;
end $$;

-- Kolom bisnis PRD pada public.packages
alter table public.packages
  add column if not exists commission_amount decimal(15,2) not null default 2000000.00,
  add column if not exists commission_deduction_trigger public.commission_deduction_trigger not null default 'on_departure',
  add column if not exists cashback_delivery_method public.cashback_delivery_method not null default 'bank_transfer',
  add column if not exists is_shared_to_marketplace boolean not null default true;

-- Validasi integritas komisi & cashback
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'packages_commission_non_negative') then
    alter table public.packages
      add constraint packages_commission_non_negative check (commission_amount >= 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'packages_commission_lte_price') then
    alter table public.packages
      add constraint packages_commission_lte_price check (commission_amount <= price);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'packages_cashback_non_negative') then
    alter table public.packages
      add constraint packages_cashback_non_negative check (cashback >= 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'packages_cashback_lte_commission') then
    alter table public.packages
      add constraint packages_cashback_lte_commission check (cashback <= commission_amount);
  end if;
end $$;

-- Proteksi visibilitas marketplace: admin platform tidak boleh mengubah is_shared_to_marketplace
create or replace function public.check_package_marketplace_visibility_permission()
returns trigger
language plpgsql
as $$
begin
  if new.is_shared_to_marketplace is distinct from old.is_shared_to_marketplace then
    if coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') in ('admin', 'operational', 'finance') then
      raise exception 'Hanya agensi travel pemilik paket yang berhak mengubah visibilitas marketplace.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_check_package_marketplace_visibility on public.packages;
create trigger trg_check_package_marketplace_visibility
  before update of is_shared_to_marketplace on public.packages
  for each row execute function public.check_package_marketplace_visibility_permission();

commit;
