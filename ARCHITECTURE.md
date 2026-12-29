# Arsitektur — UmrahQu Admin Dashboard

Dokumen ini menjelaskan struktur folder aktual, alur autentikasi & RBAC, manajemen state, grafik, serta aturan bisnis pada proyek `umrahqu-admin`.

---

## Prinsip Stack

- **UI & Framework:** Hanya **Next.js 16 (App Router)**, **React 19**, **shadcn/ui** (`radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`), dan **Tailwind CSS v4**.
- **Backend / Data:** **Supabase** (`@supabase/supabase-js`) untuk database Postgres, autentikasi JWT, dan langganan Realtime.
- **Tanpa Library Tambahan:** Grafik (`GroupedBarChart`, `SmoothAreaChart`, `DonutChart`) dibuat dengan SVG + React + Tailwind CSS murni tanpa library chart eksternal. Form & tabel memakai React standar + komponen shadcn/ui.
- **Font:** Default memakai font sistem **MacBook / Apple SF Pro** (`-apple-system, BlinkMacSystemFont, "SF Pro Display", ...`) dengan 9 font tambahan via `next/font/google` yang dapat diganti di **Pengaturan → Tampilan**.

---

## Struktur Folder

```text
admin/
├── app/
│   ├── globals.css                    # Token tema Tailwind v4 + shadcn/ui (light & dark)
│   ├── layout.tsx                     # Root layout + pendaftaran variabel font
│   ├── (auth)/                        # Route publik autentikasi
│   │   ├── login/page.tsx             # /login
│   │   └── reset-password/page.tsx    # /reset-password
│   └── (dashboard)/                   # Route terlindungi (Auth + RBAC + AdminShell)
│       ├── layout.tsx                 # Membungkus halaman dengan <AdminProvider>
│       ├── page.tsx                   # / (Dashboard utama)
│       ├── analytics/page.tsx         # /analytics
│       ├── orders-dashboard/page.tsx  # /orders-dashboard
│       ├── bookings/page.tsx          # /bookings
│       ├── notifications/page.tsx     # /notifications
│       ├── finance/
│       │   ├── page.tsx               # /finance (Overview Keuangan)
│       │   └── bank-accounts/page.tsx # /finance/bank-accounts (Rekening PT)
│       ├── transactions/page.tsx      # /transactions
│       ├── invoices/page.tsx          # /invoices
│       ├── deposits/
│       │   ├── page.tsx               # /deposits (Deposit & Mutasi Travel)
│       │   └── topups/page.tsx        # /deposits/topups (Verifikasi Top Up)
│       ├── withdraws/page.tsx         # /withdraws (Klaim Cashback Jamaah)
│       ├── travels/
│       │   ├── page.tsx               # /travels (Mitra Travel)
│       │   ├── registrations/page.tsx # /travels/registrations (Pengajuan Mitra)
│       │   └── documents/page.tsx     # /travels/documents (Dokumen Legalitas)
│       ├── domains/page.tsx           # /domains
│       ├── websites/page.tsx          # /websites
│       ├── packages/page.tsx          # /packages
│       ├── categories/page.tsx        # /categories
│       ├── agent-questions/page.tsx   # /agent-questions
│       ├── hotels/page.tsx            # /hotels
│       ├── airlines/page.tsx          # /airlines
│       ├── complaints/page.tsx        # /complaints
│       ├── reviews/page.tsx           # /reviews
│       ├── faqs/page.tsx              # /faqs
│       ├── users/page.tsx             # /users
│       ├── activity-logs/page.tsx     # /activity-logs
│       └── settings/page.tsx          # /settings
│
├── components/
│   ├── ui/                            # Primitif shadcn/ui (button, card, dialog, sheet, table, select, popover, switch, badge, input, label, textarea, separator, skeleton)
│   ├── layout/                        # Kerangka utama (admin-shell, sidebar 3 level, topbar)
│   ├── providers/
│   │   └── admin-provider.tsx         # Context terpusat: auth, RBAC, theme, font, dateRange, data Realtime, dialog, sheet, toast
│   ├── auth/                          # LoginForm, ResetPasswordForm, UnconfiguredNotice, SessionLoadingScreen
│   ├── charts/                        # GroupedBarChart, SmoothAreaChart, DonutChart (SVG murni)
│   ├── dashboard/                     # DashboardView, OrdersDashboardView, FinanceDashboardView, BookingsTable
│   ├── data-table/                    # DataListView, DataToolbar, DataTable, PaginationBar, RecordDialog, DetailSheet
│   ├── finance/                       # InvoiceView, RekeningView, DepositView, TopUpVerificationView, CashbackView
│   ├── partnership/                   # ApplicationsView, TravelsView, DocumentsView, DomainsView, WebsitesView
│   ├── master-data/                   # PackagesView, CategoriesView, AgentQuestionsView, HotelsView, AirlinesView
│   ├── support/                       # ComplaintsView, ReviewsView, FaqView
│   ├── admin/                         # UsersView, ActivityLogsView
│   ├── notifications/                 # NotificationsView
│   ├── settings/                      # SettingsView (6 tab), ThemeSelector, PasswordDialog
│   └── shared/                        # AccessDenied (403), BrandLogo, DateRangePicker, KpiCard, RealtimeIndicator, StatusBadge, ToastNotice, UserAvatar
│
├── config/
│   ├── navigation.ts                  # Definisi sidebar 3 level, mapping route ↔ section ↔ tabel ↔ kolom
│   └── permissions.ts                 # Matriks RBAC 3 role (admin, operational, finance) & helper izin
│
├── hooks/
│   ├── use-admin-auth.ts              # Listener sesi Supabase Auth + resolusi role dari app_metadata
│   └── use-admin-data.ts              # Fetch operasional + langganan Realtime + reconnect exponential backoff
│
├── lib/
│   ├── supabase.ts                    # Singleton browser client Supabase
│   ├── utils.ts                       # Helper cn() untuk shadcn/ui
│   ├── format.ts                      # Format rupiah, ringkas (Jt/M), tanggal, inisial, error
│   ├── analytics.ts                   # Filter rentang tanggal, delta persen periode, bucket grafik
│   ├── csv.ts                         # Ekspor data tabel ke CSV
│   └── records.ts                     # Mapping baris DB, CRUD (write/delete/status), validasi bisnis PRD
│
├── types/
│   └── admin.ts                       # Seluruh tipe TypeScript bersama
│
├── supabase/
│   ├── schema.sql                     # Skema inti & RLS awal
│   ├── rbac-policies.sql              # Draft policy RLS multi-role (admin, operational, finance)
│   ├── prd-business-rules.sql         # Draft enum, kolom komisi/cashback, CHECK & trigger PRD
│   └── demo-seed.sql                  # Seed contoh berlabel DEMO
│
└── components.json                    # Konfigurasi shadcn/ui
```

---

## Pola Arsitektur Utama

### 1. Thin Routes (`app/(dashboard)/**/page.tsx`)
Setiap file `page.tsx` hanya mengatur state lokal pencarian/pagination lalu menyerahkan render ke view komponen di `components/<modul>/` dan mengambil data/aksi dari `useAdmin()`.

### 2. Centralized Provider (`components/providers/admin-provider.tsx`)
- Menjaga **1 koneksi Supabase Realtime** tetap hidup saat berpindah antar halaman.
- Memusatkan `RecordDialog`, `DetailSheet`, dan `ToastNotice` sehingga tidak terduplikasi di setiap halaman.
- Menyinkronkan `themeMode` (`light` / `dark` / `system`), pilihan font, dan `profile.avatarUrl` di seluruh komponen.

### 3. Keamanan & RBAC (`config/permissions.ts`)
- Role dibaca **hanya dari `app_metadata.role`**, tidak pernah dari `user_metadata.role`.
- Nilai yang diizinkan masuk dashboard: `admin`, `operational`, `finance`.
- Proteksi berjalan di 4 lapis:
  1. **Login Guard** ([`login-form.tsx`](./components/auth/login-form.tsx)) — langsung `signOut()` jika role tidak termasuk 3 role platform.
  2. **Navigation Filtering** ([`sidebar.tsx`](./components/layout/sidebar.tsx), [`topbar.tsx`](./components/layout/topbar.tsx)) — menyembunyikan menu & hasil pencarian `Ctrl + k` di luar izin role.
  3. **Route Guard** ([`admin-provider.tsx`](./components/providers/admin-provider.tsx)) — merender [`AccessDenied`](./components/shared/access-denied.tsx) (403) saat akses URL langsung diblokir.
  4. **Action Guard & RLS** — seluruh operasi `save`/`delete`/`updateStatus`/`toggleHoldDeposit` memeriksa izin di client **dan** wajib diproteksi di server melalui policy RLS Supabase ([`supabase/rbac-policies.sql`](./supabase/rbac-policies.sql)).

### 4. Aturan Bisnis PRD yang Sudah Diterapkan
- **Komisi & Cashback Paket:** `commission_amount >= 0` & `<= price`, `cashback >= 0` & `<= commission_amount`, trigger `on_departure` (default) / `on_paid`, dan metode penyaluran `bank_transfer` / `cash`.
- **Visibilitas Marketplace:** `is_shared_to_marketplace` bersifat **read-only** di dashboard admin platform (dikelola eksklusif oleh travel pemilik paket).
- **Non-Goal Umrah-Only:** Form kategori dan tipe paket membatasi nilai ke `reguler`, `vip`, `plus`, `rombongan` dan menolak kategori Haji / wisata umum.
- **Dispute Hold Deposit:** Halaman `/complaints` menyediakan switch **`Hold Deposit`** per keluhan untuk menandai pembekuan deposit travel terkait.
- **Konfigurasi Platform:** Tab `Konfigurasi Platform` di `/settings` hanya dapat diubah oleh role `admin`.

### 5. Keputusan Arsitektur (ADR) — Non-Custodial (`REJECTED / INVALID`)
- **Status:** Modul **Dompet Internal Pengguna (`/wallets`)** beserta tabel `wallets` dan `wallet_transactions` resmi **`REJECTED / INVALID`** dan **tidak boleh dibuat**.
- **Alasan bisnis:** Platform bertindak sebagai **fasilitator**, bukan kustodian/escrow dana jamaah:
  - Pembayaran pemesanan masuk langsung ke rekening/merchant **Mitra Travel Agency** (100% gross).
  - Cashback jamaah disalurkan langsung via transfer bank / tunai saat keberangkatan (modul [`/withdraws`](./app/(dashboard)/withdraws/page.tsx)), tidak mengendap di dompet platform.
  - Saldo deposit di platform **hanya dimiliki oleh Mitra Travel Agency** (modul [`/deposits`](./app/(dashboard)/deposits/page.tsx)) untuk pemotongan komisi platform.

---

## Penyimpanan Lokal Browser (`localStorage`)

Beberapa preferensi UI disimpan per browser agar ringan tanpa mengubah skema auth/database bersama:
- `umrahqu-admin-theme` — `light` / `dark` / `system`
- `umrahqu-admin-font` — font aktif (default `sf-pro`)
- `umrahqu-admin-avatar-<email>` — foto profil terkompresi (WebP maks. 256px)
- `umrahqu-brand-icon` — ikon aplikasi dari tab Profil Perusahaan
- `umrahqu-company-profile`, `umrahqu-platform-config`, `umrahqu-notif-prefs`

---

## Referensi Operasional Tambahan

- **[`docs/panduan-rekening-koran.md`](./docs/panduan-rekening-koran.md)** — konsep 1 Jamaah = 1 Booking (`group_code`), verifikasi pembayaran manual (*pre-filled & editable nominal*), `installment_cutoff_days`, reschedule mandiri, dan rumus Saldo Efektif Deposit Travel.
- **[`docs/dokumentasi-marketplace-cicilan.md`](./docs/dokumentasi-marketplace-cicilan.md)** — referensi arsitektur sistem Marketplace publik (soft-lock kuota, payment timeout 24 jam, dan kontrak RPC checkout/pembayaran gabungan).
