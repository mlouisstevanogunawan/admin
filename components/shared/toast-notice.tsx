"use client";

import { AlertCircle, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastNoticeProps = {
  message: string;
  onClose: () => void;
};

export function ToastNotice({ message, onClose }: ToastNoticeProps) {
  if (!message) return null;
  const isError = message.startsWith("Gagal");

  return (
    <div
      role="status"
      className={cn(
        "fixed right-5 bottom-5 z-50 flex max-w-[min(440px,calc(100vw-2rem))] items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5 text-xs text-foreground shadow-xl",
      )}
    >
      <span
        className={cn(
          "inline-flex size-5 shrink-0 items-center justify-center rounded-full",
          isError
            ? "bg-destructive/15 text-destructive"
            : "bg-primary/15 text-primary",
        )}
      >
        {isError ? <AlertCircle className="size-3.5" /> : <Check className="size-3.5" />}
      </span>
      <span className="leading-snug">{message}</span>
      <button
        type="button"
        aria-label="Tutup notifikasi"
        onClick={onClose}
        className="ml-1 inline-flex size-5 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}
