import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatMoney, getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Row } from "@/types/admin";

type BookingsTableProps = {
  rows: Row[];
  loading: boolean;
  emptyText?: string;
  onViewDetail: (row: Row) => void;
};

function paymentTextClass(status: string): string {
  const lower = status.toLowerCase();
  if (lower.includes("lunas") && !lower.includes("belum")) {
    return "text-emerald-600 dark:text-emerald-400";
  }
  if (lower.includes("sebagian") || lower.includes("belum lunas")) {
    return "text-amber-600 dark:text-amber-400";
  }
  return "text-muted-foreground";
}

function bookingStatusClass(status: string): string {
  const lower = status.toLowerCase();
  if (lower.includes("batal") || lower.includes("tolak") || lower.includes("gagal")) {
    return "text-rose-500";
  }
  if (lower.includes("konfirmasi") || lower.includes("selesai")) {
    return "text-blue-600 dark:text-blue-400";
  }
  if (lower.includes("tunggu") || lower.includes("proses") || lower.includes("pending")) {
    return "text-amber-600 dark:text-amber-400";
  }
  return "text-foreground";
}

function sourceLetter(source: string | undefined): {
  code: string;
  label: string;
  color: string;
} {
  const lower = (source ?? "marketplace").toLowerCase();
  if (lower.includes("web")) {
    return { code: "WT", label: "Web Travel", color: "text-amber-600" };
  }
  if (lower.includes("off") || lower.includes("lang") || lower.includes("direct") || lower.includes("dash")) {
    return { code: "OF", label: "Offline", color: "text-blue-600" };
  }
  return { code: "MP", label: "Marketplace", color: "text-emerald-600" };
}

export function BookingsTable({
  rows,
  loading,
  emptyText = "Belum ada pesanan di Supabase.",
  onViewDetail,
}: BookingsTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="px-4">Pesanan</TableHead>
          <TableHead>Pemesan</TableHead>
          <TableHead>Paket & Keberangkatan</TableHead>
          <TableHead>Bayar & Kurang</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Last Update</TableHead>
          <TableHead className="w-16 text-center">Aksi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => {
          const isPaid =
            row.category.toLowerCase().includes("lunas") &&
            !row.category.toLowerCase().includes("belum");
          const paidAmount =
            row.paidAmount !== undefined
              ? row.paidAmount
              : isPaid
                ? row.amount
                : 0;
          const remaining =
            row.remainingAmount !== undefined
              ? row.remainingAmount
              : Math.max(0, row.amount - paidAmount);
          const src = sourceLetter(row.source);

          return (
            <TableRow key={row.id} className="hover:bg-muted/50">
              <TableCell className="px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[11px] font-semibold text-foreground">
                    {row.code}
                  </span>
                  <span className="inline-flex h-4 items-center rounded-full bg-secondary px-1.5 text-[9px] font-semibold text-muted-foreground">
                    {getInitials(row.travel || row.detail)}
                  </span>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[10px] text-muted-foreground">
                  <span>{row.date}</span>
                  <span>·</span>
                  <span className={cn("font-bold", src.color)} title={src.label}>
                    {src.code}
                  </span>
                  {row.groupCode && (
                    <>
                      <span>·</span>
                      <span className="font-mono text-[9.5px]">
                        Grup {row.groupCode}
                      </span>
                    </>
                  )}
                </div>
              </TableCell>

              <TableCell className="py-3">
                <div className="text-[11.5px] font-medium text-foreground">
                  {row.name}
                </div>
                <div className="mt-0.5 text-[10px] text-muted-foreground">
                  1 jamaah
                </div>
              </TableCell>

              <TableCell className="max-w-[240px] py-3">
                <div className="truncate text-[11.5px] font-medium text-foreground">
                  {row.detail}
                </div>
                <div className="mt-0.5 truncate text-[10px] text-muted-foreground">
                  {row.travel || "—"}
                </div>
              </TableCell>

              <TableCell className="py-3">
                <div className="text-[11.5px] font-semibold text-foreground">
                  {formatMoney(paidAmount)}
                </div>
                <div
                  className={cn(
                    "mt-0.5 text-[10px] font-medium",
                    remaining > 0
                      ? "text-rose-500"
                      : "text-emerald-600 dark:text-emerald-400",
                  )}
                >
                  {remaining > 0
                    ? `Kurang ${formatMoney(remaining)}`
                    : "Tidak ada kekurangan"}
                </div>
              </TableCell>

              <TableCell className="py-3">
                <div className={cn("text-[10.5px] font-semibold", paymentTextClass(row.category))}>
                  {row.category}
                </div>
                <div className={cn("mt-0.5 text-[10.5px] font-medium", bookingStatusClass(row.status))}>
                  {row.status}
                </div>
              </TableCell>

              <TableCell className="py-3">
                <div className="text-[10.5px] text-foreground">{row.date}</div>
                <div className="mt-0.5 text-[10px] text-muted-foreground">
                  oleh {row.name}
                </div>
              </TableCell>

              <TableCell className="py-3 text-center">
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label={`Lihat ${row.code}`}
                  onClick={() => onViewDetail(row)}
                  className="rounded-md border-border/80 text-muted-foreground hover:border-primary hover:text-primary"
                >
                  <Eye className="size-3.5" />
                </Button>
              </TableCell>
            </TableRow>
          );
        })}

        {rows.length === 0 && (
          <TableRow className="hover:bg-transparent">
            <TableCell
              colSpan={7}
              className="h-28 text-center text-xs text-muted-foreground"
            >
              {loading ? "Memuat data..." : emptyText}
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
