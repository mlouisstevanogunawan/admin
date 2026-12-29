# Panduan Operasional & Teknis: Rekening Koran, `group_code`, Verifikasi Manual, Reschedule & Deposit

Ringkasan panduan operasional untuk **UmrahQu Admin Dashboard** (`umrahqu-admin`) tanpa menghapus tabel yang sedang aktif di proyek Supabase `shgbbwevvislnfqswutc`.

---

## 1. Konsep 1 Jamaah = 1 Booking (`group_code`)

- Setiap baris di `public.bookings` merepresentasikan **1 orang jamaah** (`pilgrim_count = 1`).
- Jika 1 koordinator mendaftarkan beberapa jamaah sekaligus, baris-baris tersebut sejajar (*flat peer group*) tanpa `parent_booking_id` dan disatukan oleh **`group_code`**.
- **Format kode:** `[CHANNEL]-[YYMMDD][HASH][SEQ]`
  - `MP` = *Marketplace*
  - `WT` = *Web Travel*
  - `OF` = *Offline*
  - Contoh: `group_code` `MP-261026K8F2` dengan anggota `MP-261026K8F201`, `MP-261026K8F202`, `MP-261026K8F203`.

## 2. Verifikasi Pembayaran Manual (Pre-filled & Editable Nominal)

Pada halaman [`/deposits/topups`](../app/%28dashboard%29/deposits/topups/page.tsx):
1. Admin/Finance membuka modal **Verifikasi** pada baris yang berstatus menunggu.
2. Nominal awal terisi otomatis (*pre-filled*) dari klaim pengajuan.
3. Jika mutasi riil di rekening bank berbeda karena salah ketik, admin **langsung mengedit angka nominal** lalu klik **Terima Pembayaran** (tidak perlu menolak & upload ulang).
4. Jika dana tidak masuk / bukti tidak valid, admin memilih **Tolak** dan mengisi **alasan penolakan** wajib untuk jejak audit.

## 3. Pengaturan Cut-off Cicilan (`installment_cutoff_days`)

- Diatur pada **Pengaturan → Konfigurasi Platform** (default **30 hari** sebelum keberangkatan).
- Jika selisih hari keberangkatan `> installment_cutoff_days`, skema cicilan tersedia; jika `<= installment_cutoff_days`, wajib pembayaran penuh.

## 4. Reschedule Mandiri Per Jamaah

Karena setiap jamaah berdiri sendiri di bawah `group_code`, perubahan jadwal (`package_id` / `package_departure_id`) pada 1 jamaah tidak mengganggu riwayat pembayaran maupun anggota lain dalam grup yang sama.

## 5. Tata Kelola Saldo Deposit Mitra Travel

$$\text{Saldo Efektif} = \text{Saldo Fisik (balance)} - \text{Saldo Ditahan (hold\_balance)}$$

| Tipe Mutasi | Saldo Fisik (`balance`) | Saldo Ditahan (`hold_balance`) | Waktu Kejadian |
| :--- | :---: | :---: | :--- |
| `topup` | `+` | Tetap | Top-up deposit disetujui Admin Platform |
| `commission_hold` | Tetap | `+` | Setoran pertama booking marketplace diverifikasi (`paid`) |
| `commission_released` | Tetap | `-` | Booking marketplace `confirmed` dibatalkan sebelum berangkat |
| `commission_hold_adjusted` | Tetap | `+/-` | Reschedule jamaah ke paket dengan komisi berbeda |
| `commission_settled` | `-` | `-` | Paket berstatus `ongoing` (jamaah berangkat) |
