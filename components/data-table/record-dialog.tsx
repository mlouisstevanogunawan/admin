"use client";

import { FormEvent } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Row } from "@/types/admin";

type RecordDialogProps = {
  open: boolean;
  section: string;
  table: string | undefined;
  editRow: Row | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function RecordDialog({
  open,
  section,
  table,
  editRow,
  onOpenChange,
  onSubmit,
}: RecordDialogProps) {
  const isPackage = table === "packages";
  const isBank = section === "Rekening";
  const isInvoice = section === "Invoice";
  const isHotel = section === "Hotel";
  const isAirline = section === "Maskapai";
  const isQuestion = section === "Pertanyaan Agen";
  const isFaq = section === "FAQ";
  const isUser = section === "Pengguna";
  const nameLabel = isBank
    ? "Nama Bank *"
    : isInvoice
      ? "No. Faktur *"
      : isHotel
        ? "Nama Hotel *"
        : isAirline
          ? "Nama Maskapai *"
          : isQuestion || isFaq
            ? "Pertanyaan *"
            : isUser
              ? "Nama Pengguna *"
              : "Nama *";
  const detailLabel = isBank
    ? "Nomor Rekening *"
    : isInvoice
      ? "Jamaah / Deskripsi *"
      : isHotel
        ? "Kota (Makkah / Madinah) *"
        : isAirline
          ? "Kode IATA (contoh: GA, EK) *"
          : isQuestion
            ? "Keterangan (tulis 'Wajib diisi' jika wajib) *"
            : isFaq
              ? "Jawaban *"
              : isUser
                ? "Email *"
                : isPackage
                  ? "Travel / Agency *"
                  : "Detail *";
  const amountLabel = isHotel
    ? "Bintang Hotel (1–5)"
    : isQuestion
      ? "Bobot"
      : "Nominal (Rp)";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={isPackage ? "max-w-lg" : "max-w-md"}>
        <DialogHeader>
          <span className="text-[10px] font-bold tracking-widest text-primary uppercase">
            {editRow ? "Ubah Data" : "Data Baru"}
          </span>
          <DialogTitle>
            {editRow ? "Edit" : "Tambah"} {section}
          </DialogTitle>
          <DialogDescription>
            Perubahan akan langsung disimpan ke database Supabase.
          </DialogDescription>
        </DialogHeader>

        <form
          key={editRow?.id ?? `new-${section}`}
          onSubmit={onSubmit}
          className="grid gap-3.5"
        >
          <div className="grid gap-1.5">
            <Label htmlFor="record-name">{nameLabel}</Label>
            <Input
              id="record-name"
              name="name"
              required
              placeholder={isBank ? "Contoh: BCA, Mandiri, BSI" : undefined}
              defaultValue={editRow?.name ?? ""}
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="record-detail">{detailLabel}</Label>
            <Input
              id="record-detail"
              name="detail"
              required
              placeholder={isBank ? "Contoh: 1109 8821 8998" : undefined}
              defaultValue={editRow?.detail === "—" ? "" : editRow?.detail ?? ""}
            />
          </div>

          {!isBank && (
            <div className="grid gap-1.5">
              <Label htmlFor="record-amount">{amountLabel}</Label>
              <Input
                id="record-amount"
                name="amount"
                type="number"
                min={isHotel ? "1" : "0"}
                max={isHotel ? "5" : undefined}
                defaultValue={editRow?.amount ?? (isHotel ? 3 : 0)}
              />
            </div>
          )}

          {isPackage && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="pkg-duration">Durasi (hari) *</Label>
                <Input
                  id="pkg-duration"
                  name="duration"
                  type="number"
                  min="1"
                  step="1"
                  required
                  defaultValue={editRow?.packageDetails?.duration || ""}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pkg-departure">Keberangkatan *</Label>
                <Input
                  id="pkg-departure"
                  name="departure"
                  required
                  defaultValue={editRow?.packageDetails?.departure ?? ""}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pkg-city">Kota / Tujuan *</Label>
                <Input
                  id="pkg-city"
                  name="city"
                  required
                  defaultValue={editRow?.packageDetails?.city ?? ""}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pkg-airline">Maskapai *</Label>
                <Input
                  id="pkg-airline"
                  name="airline"
                  required
                  defaultValue={editRow?.packageDetails?.airline ?? ""}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pkg-hotel-makkah">Hotel Makkah *</Label>
                <Input
                  id="pkg-hotel-makkah"
                  name="hotel_makkah"
                  required
                  defaultValue={editRow?.packageDetails?.hotelMakkah ?? ""}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pkg-hotel-madinah">Hotel Madinah *</Label>
                <Input
                  id="pkg-hotel-madinah"
                  name="hotel_madinah"
                  required
                  defaultValue={editRow?.packageDetails?.hotelMadinah ?? ""}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pkg-stars">Bintang Hotel (1–5) *</Label>
                <Input
                  id="pkg-stars"
                  name="stars"
                  type="number"
                  min="1"
                  max="5"
                  step="1"
                  required
                  defaultValue={editRow?.packageDetails?.stars ?? 1}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pkg-quota">Kuota *</Label>
                <Input
                  id="pkg-quota"
                  name="quota"
                  type="number"
                  min="0"
                  step="1"
                  required
                  defaultValue={editRow?.packageDetails?.quota ?? 0}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pkg-seats">Kursi tersedia *</Label>
                <Input
                  id="pkg-seats"
                  name="seats"
                  type="number"
                  min="0"
                  step="1"
                  required
                  defaultValue={editRow?.packageDetails?.seats ?? 0}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pkg-type">Tipe paket *</Label>
                <select
                  id="pkg-type"
                  name="type"
                  required
                  defaultValue={editRow?.packageDetails?.type ?? "reguler"}
                  className="flex h-8 w-full rounded-md border border-input bg-muted/60 px-2.5 text-xs text-foreground outline-none focus-visible:border-primary"
                >
                  <option value="reguler">reguler — Umrah Reguler</option>
                  <option value="vip">vip — Umrah VIP</option>
                  <option value="plus">plus — Umrah Plus</option>
                  <option value="rombongan">rombongan — Umrah Rombongan</option>
                </select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pkg-commission">Komisi Platform (Rp/pax) *</Label>
                <Input
                  id="pkg-commission"
                  name="commission_amount"
                  type="number"
                  min="0"
                  step="1000"
                  required
                  defaultValue={editRow?.packageDetails?.commissionAmount ?? 2000000}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pkg-cashback">Alokasi Cashback (Rp/pax) *</Label>
                <Input
                  id="pkg-cashback"
                  name="cashback"
                  type="number"
                  min="0"
                  step="1000"
                  required
                  defaultValue={editRow?.packageDetails?.cashback ?? 0}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pkg-trigger">Trigger Potong Komisi</Label>
                <select
                  id="pkg-trigger"
                  name="commission_deduction_trigger"
                  defaultValue={
                    editRow?.packageDetails?.commissionDeductionTrigger ??
                    "on_departure"
                  }
                  className="flex h-8 w-full rounded-md border border-input bg-muted/60 px-2.5 text-xs text-foreground outline-none focus-visible:border-primary"
                >
                  <option value="on_departure">on_departure (Default)</option>
                  <option value="on_paid">on_paid (Saat Lunas)</option>
                </select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pkg-delivery">Metode Cashback Jamaah</Label>
                <select
                  id="pkg-delivery"
                  name="cashback_delivery_method"
                  defaultValue={
                    editRow?.packageDetails?.cashbackDeliveryMethod ??
                    "bank_transfer"
                  }
                  className="flex h-8 w-full rounded-md border border-input bg-muted/60 px-2.5 text-xs text-foreground outline-none focus-visible:border-primary"
                >
                  <option value="bank_transfer">bank_transfer (Transfer Bank)</option>
                  <option value="cash">cash (Tunai saat keberangkatan)</option>
                </select>
              </div>
              <div className="grid gap-1.5 sm:col-span-2">
                <div className="rounded-md border border-border bg-muted/40 px-3 py-2 text-[10.5px] text-muted-foreground">
                  <strong className="text-foreground">Visibilitas Marketplace:</strong>{" "}
                  {(editRow?.packageDetails?.isSharedToMarketplace ?? true)
                    ? "Ditampilkan (Read-only)"
                    : "Disembunyikan (Read-only)"}{" "}
                  — sesuai PRD, hanya agensi travel pemilik paket yang berhak mengubah visibilitas ini.
                </div>
              </div>
              <div className="grid gap-1.5 sm:col-span-2">
                <Label htmlFor="pkg-image">URL gambar (opsional)</Label>
                <Input
                  id="pkg-image"
                  name="image"
                  type="url"
                  defaultValue={editRow?.packageDetails?.image ?? ""}
                />
              </div>
              <div className="grid gap-1.5 sm:col-span-2">
                <Label htmlFor="pkg-description">Deskripsi (min. 30 karakter) *</Label>
                <Textarea
                  id="pkg-description"
                  name="description"
                  minLength={30}
                  required
                  defaultValue={editRow?.packageDetails?.description ?? ""}
                />
              </div>
            </div>
          )}

          <div className="grid gap-1.5">
            <Label htmlFor="record-status">Status *</Label>
            <Input
              id="record-status"
              name="status"
              required
              defaultValue={editRow?.status ?? "Aktif"}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit">
              <Check className="size-3.5" />
              Simpan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
