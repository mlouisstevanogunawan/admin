# 05. Pola Form, Tabel & UI

*Estimasi waktu: 20 menit*

## Komponen Standar (`components/ui/`)
Seluruh UI wajib dibangun dari primitif shadcn/ui + Tailwind CSS v4 (tanpa menambah library UI/form/chart baru):
- Tombol & badge: `Button`, `Badge`, `StatusBadge`
- Layout & kartu: `Card`, `KpiCard`, `Separator`, `Skeleton`
- Input & form: `Input`, `Label`, `Textarea`, `Select`, `Switch`
- Overlay: `Dialog` (`RecordDialog`, `VerifyTopUpDialog`, `PasswordDialog`), `Sheet` (`DetailSheet`), `Popover` (filter, date range, profil, menu aksi `⋮`)
- Tabel: `Table` + `PaginationBar`

## Modal & Sheet Terpusat
`RecordDialog`, `DetailSheet`, dan `ToastNotice` dirender **satu kali** di dalam [`components/providers/admin-provider.tsx`](../../components/providers/admin-provider.tsx). Halaman cukup memanggil:
- `openCreateDialog(section?)`
- `openEditDialog(row)`
- `openDetailSheet(row)`
- `notify(message)`

## Grafik SVG Murni (`components/charts/`)
- **`GroupedBarChart`** — perbandingan kanal penjualan / pendapatan platform.
- **`SmoothAreaChart`** — tren pendapatan, tren pesanan, dan volume pembayaran.
- **`DonutChart`** — distribusi status pesanan dan pembayaran.

## Tema, Font & Responsivitas
- Mendukung **Terang**, **Gelap**, dan **Sistem (Otomatis)** lewat class `.dark` dan token CSS di [`app/globals.css`](../../app/globals.css).
- Font default: **MacBook / Apple SF Pro** dengan 9 font tambahan via `next/font/google`.
- Semua tabel memakai container `overflow-x-auto` dan toolbar memakai `flex-wrap` agar nyaman di layar HP.
