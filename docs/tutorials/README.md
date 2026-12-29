# Seri Tutorial & Panduan Pengembang UmrahQu Admin

Panduan orientasi pengembang (*onboarding*) untuk **UmrahQu Admin Dashboard** — disesuaikan dengan stack aktual proyek (**Next.js 16 App Router**, **shadcn/ui**, **Tailwind CSS v4**, dan **Supabase**).

---

## Peta Jalan Orientasi

| Hari | Target Capaian | Modul Terkait |
| :--- | :--- | :--- |
| **Hari 1** | Menyiapkan lingkungan lokal, memahami struktur folder, dan login dengan akun staf. | [01. Setup Lingkungan Lokal](./01-local-environment-setup.md)<br>[02. Tur Arsitektur & Codebase](./02-architecture-and-codebase-tour.md) |
| **Hari 2** | Memahami alur SQL/RLS Supabase, Realtime, serta pola form/tabel shadcn/ui. | [04. Alur Database & Supabase](./04-database-and-supabase-workflow.md)<br>[05. Pola Form, Tabel & UI](./05-forms-tables-and-ui-patterns.md) |
| **Hari 3** | Menambahkan halaman/modul baru end-to-end dan menangani kendala umum. | [03. Panduan Membuat Fitur Baru](./03-creating-a-new-feature-guide.md)<br>[06. Troubleshooting & Gotchas](./06-troubleshooting-and-gotchas.md) |

---

## Daftar Modul

1. [01. Setup Lingkungan Lokal](./01-local-environment-setup.md) — Node.js 20+, `.env.local`, `npm run dev`, login pertama.
2. [02. Tur Arsitektur & Codebase](./02-architecture-and-codebase-tour.md) — Route Groups `app/(auth)` & `app/(dashboard)`, `AdminProvider`, RBAC 3 role (`admin`, `operational`, `finance`).
3. [03. Panduan Membuat Fitur Baru](./03-creating-a-new-feature-guide.md) — Langkah menambah halaman baru, mapping navigasi, izin role, dan komponen UI.
4. [04. Alur Database & Supabase](./04-database-and-supabase-workflow.md) — Skema SQL di `supabase/`, policy RLS berbasis `app_metadata.role`, Realtime, dan helper `lib/records.ts`.
5. [05. Pola Form, Tabel & UI](./05-forms-tables-and-ui-patterns.md) — Primitif `components/ui/`, grafik SVG murni, dialog/sheet terpusat, responsivitas & tema.
6. [06. Troubleshooting & Gotchas](./06-troubleshooting-and-gotchas.md) — Error `.next/types`, RLS/role, Realtime, sertifikat SSL, dan checklist sebelum commit.

---

> [!TIP]
> **Prinsip Utama UmrahQu Admin:**
> Pertahankan stack minimal (**Next.js, shadcn/ui, Tailwind CSS v4**), selalu cek izin RBAC lewat `config/permissions.ts`, dan jalankan `npm run typecheck` serta `npm run build` sebelum commit.
