# 06. Troubleshooting & Gotchas

*Estimasi waktu: 10 menit*

## 1. Error `.next/types/validator.ts` setelah memindahkan/menghapus route
Bersihkan cache tipe Next.js lalu generate ulang:
```powershell
Remove-Item -Recurse -Force ".next/types",".next/dev/types" -ErrorAction SilentlyContinue
npx next typegen
npm run typecheck
```

## 2. Login berhasil lalu langsung keluar / ditolak
- Pastikan akun memiliki **`raw_app_meta_data.role`** bernilai `admin`, `operational`, atau `finance` (bukan hanya `raw_user_meta_data.role`).
- Setelah mengubah `raw_app_meta_data`, **logout & login ulang** agar JWT diperbarui.

## 3. Halaman menampilkan "403 Akses Dibatasi"
- Role akun tersebut tidak memiliki izin untuk route terkait di [`config/permissions.ts`](../../config/permissions.ts).
- Contoh: `finance` tidak bisa membuka `/users` atau `/travels`; `operational` tidak bisa membuka `/finance/bank-accounts`.

## 4. Grafik atau tabel kosong padahal ada data di Supabase
- Periksa **Date Range Picker** di kanan atas Dashboard — defaultnya adalah **30 hari terakhir**. Pilih preset **Semua** untuk melihat data di luar 30 hari terakhir.
- Pastikan policy RLS mengizinkan `SELECT` untuk role akun yang sedang login.

## 5. Error sertifikat SSL saat memanggil Supabase dari terminal Windows
- Jika Node/PowerShell memunculkan `UNABLE_TO_VERIFY_LEAF_SIGNATURE`, cek tanggal/jam sistem Windows atau proxy/antivirus SSL inspection. Jangan mematikan verifikasi TLS di kode produksi.

## 6. Gotchas React 19 & Tailwind CSS v4
- **React 19:** `ref` dapat diterima langsung sebagai prop biasa tanpa `React.forwardRef(...)` (lihat semua komponen di `components/ui/`).
- **Tailwind CSS v4:** tidak menggunakan `tailwind.config.js`. Seluruh token warna, font, dan radius didefinisikan langsung via `@theme inline` di [`app/globals.css`](../../app/globals.css).

## Checklist Sebelum Commit
```bash
npm run typecheck
npm run build
```
Pastikan tidak ada error TypeScript, tidak ada file `.env` yang ikut ter-commit, dan tidak ada library tambahan di luar stack yang disepakati.
