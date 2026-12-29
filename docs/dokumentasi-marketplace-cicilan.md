# Dokumentasi Teknis Sistem Marketplace: Skema Cicilan, Kode Grup (`group_code`), & Deposit Hold Balance

Arsip referensi teknis untuk **Sistem Marketplace (Web Publik & Jamaah)** yang berpasangan dengan **UmrahQu Admin Dashboard** (`umrahqu-admin`).

> **Catatan cakupan:** RPC checkout & upload bukti bayar di bawah ini dijalankan oleh aplikasi **Marketplace Frontend (Web Publik)** terpisah, bukan oleh `umrahqu-admin`.

---

## 1. Prinsip Desain

- **1 Jamaah = 1 Baris `bookings` (`pilgrim_count = 1`)** sebagai Header Kartu Piutang (`total`, `paid_amount`, `remaining_amount`, `remaining_due_date`, `payment_scheme`, `payment_status`, `status`).
- **Flat Peer Group (`group_code`)** — tanpa `parent_booking_id`.
- **Format kode:**
  - `group_code` (13 karakter): `[CHANNEL]-[YYMMDD][4CHAR_HASH]` (contoh: `MP-261026K8F2`)
  - `booking_code` (15 karakter): `[group_code][2DIGIT_SEQ]` (contoh: `MP-261026K8F201..03`)
  - Prefix saluran: `MP` (`marketplace`), `WT` (`web_travel`), `OF` (`offline`).
- **Batch pembayaran (`payment_batch_code`)**: 1x transfer gabungan rombongan mencatat `N` baris `payments` yang diikat oleh kode batch sama (contoh: `PAY-261026X9M4`).

## 2. Aturan Bisnis Marketplace

1. **Cut-off Pendaftaran Cicilan (`tenants.installment_cutoff_days`, default 30 hari):**
   - `(departure_date - today) > installment_cutoff_days` → boleh `full_payment` atau `installment` (DP minimal `packages.min_dp_amount`).
   - `(departure_date - today) <= installment_cutoff_days` → hanya `full_payment`.
2. **Soft-Lock Kuota Kursi & Timeout Pembayaran Awal (24 jam):**
   - Checkout langsung mengunci `packages.quota_taken` secara atomik (`pending_payment`).
   - Jika dalam `platform_settings.payment_timeout_hours` (24 jam) tidak ada bukti bayar atau bukti awal ditolak, booking otomatis `cancelled` dan kursi dilepas.
3. **Visibilitas Paket Berdasarkan Saldo Efektif Travel:**
   $$\text{Saldo Efektif Travel} = \text{deposits.balance} - \text{deposits.hold\_balance}$$
   Paket yang dibagikan ke marketplace (`is_shared_to_marketplace = true`) hanya tayang bila saldo efektif mencukupi komisi platform.

## 3. Referensi RPC (untuk Marketplace Frontend)

- **`create_group_bookings(p_package_id, p_customer_id, p_pilgrims, p_payment_scheme, p_booking_channel, p_package_departure_id)`** — checkout 1 atau banyak jamaah sekaligus.
- **Ambil grup pesanan:** query `bookings` dengan `.eq("group_code", groupCode).is("deleted_at", null).order("booking_code", { ascending: true })`.
- **`submit_group_or_single_payment(p_allocations, p_proof_url, p_payment_channel, p_notes)`** — kirim bukti transfer individu atau gabungan satu grup.
- **`verify_payment_or_batch(p_action, p_payment_id, p_payment_batch_code, p_adjusted_allocations, p_notes)`** — verifikasi manual di sisi Travel/Admin dengan nominal *pre-filled & editable*.

## 4. Sinkronisasi dengan `umrahqu-admin`

- `/bookings` & Dashboard: menampilkan `group_code`, badge `MP`/`WT`/`OF`, `paid_amount`, dan `remaining_amount`.
- `/deposits`: menampilkan **Saldo Fisik**, **Saldo Ditahan (`hold_balance`)**, **Saldo Efektif**, dan referensi 5 tipe mutasi.
- `/deposits/topups`: dialog verifikasi manual *pre-filled & editable* nominal + alasan penolakan.
- `/settings`: pengaturan `installment_cutoff_days` (default 30 hari) dan `payment_timeout_hours` (default 24 jam) khusus role `admin`.
