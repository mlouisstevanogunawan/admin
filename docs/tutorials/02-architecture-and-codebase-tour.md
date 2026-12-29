# 02. Tur Arsitektur & Codebase

*Estimasi waktu: 20 menit*

## Anatomi Folder Utama

- **`app/(auth)/`** — Halaman publik (`/login`, `/reset-password`).
- **`app/(dashboard)/`** — Seluruh halaman admin terlindungi, dibungkus oleh `AdminProvider` (`app/(dashboard)/layout.tsx`). File `page.tsx` dibuat tipis (*thin route*).
- **`components/ui/`** — Primitif shadcn/ui (`button`, `card`, `dialog`, `sheet`, `table`, `select`, `popover`, `switch`, `badge`, `input`, `label`, `textarea`, `separator`, `skeleton`).
- **`components/<modul>/`** — Tampilan fitur (`dashboard`, `finance`, `partnership`, `master-data`, `support`, `admin`, `settings`, `notifications`).
- **`components/charts/`** — Grafik SVG murni tanpa library chart tambahan (`GroupedBarChart`, `SmoothAreaChart`, `DonutChart`).
- **`components/providers/admin-provider.tsx`** — State terpusat untuk auth, RBAC, theme, font, rentang tanggal, data Realtime Supabase, `RecordDialog`, `DetailSheet`, dan toast.
- **`config/navigation.ts`** — Struktur sidebar 3 level & pemetaan route ↔ section ↔ tabel ↔ kolom.
- **`config/permissions.ts`** — Matriks RBAC 3 role (`admin`, `operational`, `finance`).
- **`hooks/`** — `use-admin-auth.ts` dan `use-admin-data.ts`.
- **`lib/`** — `supabase.ts`, `records.ts`, `analytics.ts`, `format.ts`, `csv.ts`, `utils.ts`.

## Aliran Ketergantungan Searah (Hard Boundaries)

```mermaid
graph TD
    subgraph AppLayer ["Layer 3: App Layer (app/)"]
        Page["page.tsx (Tipis, komposisi UI)"]
        Layout["layout.tsx (AdminProvider & Shell)"]
    end

    subgraph FeatureLayer ["Layer 2: Modul Fitur (components/<modul>/)"]
        Views["View Komponen (finance, partnership, master-data, support, admin)"]
        Charts["components/charts/ (SVG murni)"]
    end

    subgraph SharedLayer ["Layer 1: Shared Core"]
        UI["components/ui/ & components/shared/"]
        Config["config/ (navigation, permissions)"]
        Lib["lib/ & hooks/ & types/"]
    end

    SharedLayer --> FeatureLayer
    FeatureLayer --> AppLayer
```

1. **Hindari cross-import antar modul fitur**: kode yang dipakai lebih dari 1 modul letakkan di `components/shared/`, `lib/`, `config/`, atau `types/`.
2. **Routing tipis (`app/(dashboard)/**/page.tsx`)**: cukup atur state lokal pencarian/pagination dan panggil komponen view + `useAdmin()`.
3. **Shared layer tidak boleh mengimpor modul fitur**.
4. **Modal/Sheet terpusat**: gunakan `openCreateDialog`, `openEditDialog`, dan `openDetailSheet` dari `AdminProvider` (pengganti `DialogProvider`).

## Matriks Peran (RBAC)

Role dibaca **strictly dari `app_metadata.role`** (bukan `user_metadata.role`):
- **`admin`**: akses penuh seluruh modul + **Konfigurasi Platform**.
- **`operational`**: penuh pada pengajuan/dokumen mitra, komplain, ulasan, FAQ, website & domain; `approve/reject` pada `/travels`; diblokir dari `/finance/bank-accounts`.
- **`finance`**: penuh pada transaksi, invoice, deposit, top up, pencairan cashback, dan `/finance/bank-accounts`; diblokir dari kemitraan, website/domain, pengguna, dan master data selain `/packages`.

Detail lengkap arsitektur dapat dibaca di [`ARCHITECTURE.md`](../../ARCHITECTURE.md).
