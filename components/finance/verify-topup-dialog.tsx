"use client";

import { FormEvent, useEffect, useState } from "react";
import { Check, X } from "lucide-react";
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
import { formatMoney } from "@/lib/format";
import type { Row } from "@/types/admin";

type VerifyTopUpDialogProps = {
  row: Row | null;
  onClose: () => void;
  onApprove: (row: Row, adjustedAmount: number, notes: string) => void;
  onReject: (row: Row, reason: string) => void;
};

export function VerifyTopUpDialog({
  row,
  onClose,
  onApprove,
  onReject,
}: VerifyTopUpDialogProps) {
  const [amount, setAmount] = useState("0");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (row) {
      setAmount(String(row.amount ?? 0));
      setNotes("");
      setError("");
    }
  }, [row]);

  function handleApprove(event: FormEvent) {
    event.preventDefault();
    if (!row) return;
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError("Masukkan nominal riil yang valid (lebih dari Rp 0).");
      return;
    }
    onApprove(row, numeric, notes.trim());
    onClose();
  }

  function handleReject() {
    if (!row) return;
    if (!notes.trim()) {
      setError("Isi alasan penolakan pada kolom catatan terlebih dahulu.");
      return;
    }
    onReject(row, notes.trim());
    onClose();
  }

  return (
    <Dialog open={Boolean(row)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <span className="text-[10px] font-bold tracking-widest text-primary uppercase">
            Verifikasi Pembayaran Manual
          </span>
          <DialogTitle>{row?.name}</DialogTitle>
          <DialogDescription>
            Referensi: <span className="font-mono">{row?.code}</span> · Klaim awal:{" "}
            <strong>{formatMoney(row?.amount ?? 0)}</strong>. Edit nominal jika
            mutasi riil di rekening berbeda.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleApprove} className="grid gap-3.5">
          <div className="grid gap-1.5">
            <Label htmlFor="verify-amount">Nominal Riil Masuk (Rp) *</Label>
            <Input
              id="verify-amount"
              type="number"
              min="1"
              step="1000"
              required
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="verify-notes">
              Catatan Mutasi / Alasan Penolakan
            </Label>
            <Textarea
              id="verify-notes"
              placeholder="Contoh: Mutasi BSI diterima sesuai struk, atau alasan penolakan..."
              value={notes}
              onChange={(event) => {
                setNotes(event.target.value);
                setError("");
              }}
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/10 px-2.5 py-2 text-[11px] text-destructive"
            >
              {error}
            </p>
          )}

          <DialogFooter className="flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleReject}
              className="border-rose-500/40 text-rose-500 hover:bg-rose-500/10"
            >
              <X className="size-3.5" />
              Tolak
            </Button>
            <Button
              type="submit"
              className="bg-[#107c61] text-white hover:bg-[#0d6952] border-0"
            >
              <Check className="size-3.5" />
              Terima Pembayaran
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
