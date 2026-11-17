-- Demo data only. These rows are stored in the shared database.
begin;

insert into public.travels (name, city, email, status)
select 'DEMO — Barokah Umrah Travel', 'Kota Contoh', 'demo@barokah.invalid', 'DEMO'
where not exists (
  select 1 from public.travels
  where name = 'DEMO — Barokah Umrah Travel'
);

insert into public.packages (
  name, travel_name, agency, price, cashback, duration, departure, city, airline,
  hotel_makkah, hotel_madinah, stars, category, quota, seats, type, image, description, status
)
select
  'DEMO — Umrah Hemat 9 Hari', 'DEMO — Barokah Umrah Travel', 'DEMO — Barokah Umrah Travel',
  25000000, 0, 9, 'DEMO — Jadwal belum ditentukan', 'DEMO — Makkah & Madinah',
  'DEMO — Maskapai belum ditentukan', 'DEMO — Hotel contoh Makkah',
  'DEMO — Hotel contoh Madinah', 1, 'Umrah', 20, 20, 'Umrah', '',
  'DEMO — Deskripsi contoh, bukan penawaran perjalanan nyata.', 'DEMO'
where not exists (
  select 1 from public.packages
  where name = 'DEMO — Umrah Hemat 9 Hari'
);

insert into public.packages (
  name, travel_name, agency, price, cashback, duration, departure, city, airline,
  hotel_makkah, hotel_madinah, stars, category, quota, seats, type, image, description, status
)
select
  'DEMO — Umrah Plus Turki 12 Hari', 'DEMO — Barokah Umrah Travel', 'DEMO — Barokah Umrah Travel',
  39500000, 0, 12, 'DEMO — Jadwal belum ditentukan', 'DEMO — Makkah, Madinah & Turki',
  'DEMO — Maskapai belum ditentukan', 'DEMO — Hotel contoh Makkah',
  'DEMO — Hotel contoh Madinah', 1, 'Umrah Plus', 15, 15, 'Umrah Plus', '',
  'DEMO — Deskripsi contoh, bukan penawaran perjalanan nyata.', 'DEMO'
where not exists (
  select 1 from public.packages
  where name = 'DEMO — Umrah Plus Turki 12 Hari'
);

insert into public.packages (
  name, travel_name, agency, price, cashback, duration, departure, city, airline,
  hotel_makkah, hotel_madinah, stars, category, quota, seats, type, image, description, status
)
select
  'DEMO — Umrah Keluarga 10 Hari', 'DEMO — Barokah Umrah Travel', 'DEMO — Barokah Umrah Travel',
  32000000, 0, 10, 'DEMO — Jadwal belum ditentukan', 'DEMO — Makkah & Madinah',
  'DEMO — Maskapai belum ditentukan', 'DEMO — Hotel contoh Makkah',
  'DEMO — Hotel contoh Madinah', 1, 'Umrah Keluarga', 12, 12, 'Umrah Keluarga', '',
  'DEMO — Deskripsi contoh, bukan penawaran perjalanan nyata.', 'DEMO'
where not exists (
  select 1 from public.packages
  where name = 'DEMO — Umrah Keluarga 10 Hari'
);

insert into public.faqs (question, answer, category, is_published)
select
  'DEMO — Dokumen apa yang perlu disiapkan?',
  'Contoh konten. Periksa persyaratan terbaru kepada travel sebelum digunakan.',
  'DEMO',
  false
where not exists (
  select 1 from public.faqs
  where question = 'DEMO — Dokumen apa yang perlu disiapkan?'
);

insert into public.faqs (question, answer, category, is_published)
select
  'DEMO — Apa saja yang termasuk dalam harga paket?',
  'Contoh konten. Rincian biaya harus dikonfirmasi kepada travel yang menangani paket.',
  'DEMO',
  false
where not exists (
  select 1 from public.faqs
  where question = 'DEMO — Apa saja yang termasuk dalam harga paket?'
);

insert into public.faqs (question, answer, category, is_published)
select
  'DEMO — Bagaimana cara mendaftar?',
  'Contoh alur. Jangan gunakan data demo untuk pendaftaran atau transaksi nyata.',
  'DEMO',
  false
where not exists (
  select 1 from public.faqs
  where question = 'DEMO — Bagaimana cara mendaftar?'
);

commit;
