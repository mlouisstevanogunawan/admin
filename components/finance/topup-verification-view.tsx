"use client";

import { useMemo, useState } from "react";
import { Check, Search, X } from "lucide-react";
import { PaginationBar } from "@/components/data-table/pagination-bar";
import { VerifyTopUpDialog } from "@/components/finance/verify-topup-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Row } from "@/types/admin";

type TopUpVerificationViewProps = {
  rows: Row[];
  loading: boolean;
  error: string;
  search: string;
  filterStatus: string;
  page: number;
  pageSize: number;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onUpdateStatus: (
    row: Row,
    nextStatus: string,
    options?: { adjustedAmount?: number; notes?: string },
  ) => void;
  onViewDetail: (row: Row) => void;
};

function isWaiting(status: string) {
  return /tunggu|pending|proses|verifikasi/i.test(status);
}

function isApproved(status: string) {
  return /setuju|aktif|lunas|selesai|approved/i.test(status);
}

function isRejected(status: string) {
  return /tolak|batal|gagal|reject/i.test(status);
}

export function TopUpVerificationView({
  rows,
  loading,
  error,
  search,
  filterStatus,
  page,
  pageSize,
  onSearchChange,
  onStatusChange,
  onPageChange,
  onPageSizeChange,
  onUpdateStatus,
  onViewDetail,
}: TopUpVerificationViewProps) {
  const [verifyRow, setVerifyRow] = useState<Row | null>(null);
  const waitingCount = rows.filter((row) => isWaiting(row.status)).length;

  const tabs = [
    { id: "Semua Status", label: "Semua" },
    { id: "Menunggu", label: `Menunggu (${waitingCount})` },
    { id: "Disetujui", label: "Disetujui" },
    { id: "Ditolak", label: "Ditolak" },
  ];

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter((row) => {
      const matchTab =
        filterStatus === "Semua Status" ||
        (filterStatus === "Menunggu" && isWaiting(row.status)) ||
        (filterStatus === "Disetujui" && isApproved(row.status)) ||
        (filterStatus === "Ditolak" && isRejected(row.status));
      const matchSearch =
        !query ||
        row.name.toLowerCase().includes(query) ||
        row.code.toLowerCase().includes(query) ||
        row.detail.toLowerCase().includes(query) ||
        row.travel.toLowerCase().includes(query);
      return matchTab && matchSearch;
    });
  }, [rows, filterStatus, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-heading text-xl font-bold tracking-tight text-foreground">
            Verifikasi Isi Saldo
          </h1>
          <p className="mt-0.5 text-[11.5px] text-muted-foreground">
            {waitingCount} pengajuan menunggu verifikasi
          </p>
        </div>

        <div className="relative w-full sm:max-w-[270px]">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari travel / referensi / pengirim..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-9 rounded-lg bg-card pl-9 text-xs"
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
        >
          Gagal memuat data: {error}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        {tabs.map((tab) => {
          const active = filterStatus === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onStatusChange(tab.id)}
              className={cn(
                "h-7 rounded-md border px-3 text-[11px] font-medium transition-colors cursor-pointer",
                active
                  ? "border-[#107c61] bg-[#107c61] text-white"
                  : "border-border bg-card text-foreground hover:bg-secondary",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <Card className="overflow-hidden rounded-xl border-border shadow-none">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-4">Tanggal</TableHead>
              <TableHead>Travel</TableHead>
              <TableHead>Referensi</TableHead>
              <TableHead>Nominal</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-32 text-right pr-4">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.map((row) => {
              const waiting = isWaiting(row.status);
              const approved = isApproved(row.status);
              const rejected = isRejected(row.status);

              return (
                <TableRow
                  key={row.id}
                  className="hover:bg-muted/40"
                >
                  <TableCell className="px-4 py-3 text-[11px] text-foreground">
                    {row.date}
                  </TableCell>
                  <TableCell className="py-3">
                    <button
                      type="button"
                      onClick={() => onViewDetail(row)}
                      className="text-left cursor-pointer hover:text-primary"
                    >
                      <div className="text-[11.5px] font-semibold text-foreground">
                        {row.name}
                      </div>
                      <div className="mt-0.5 text-[10px] text-muted-foreground">
                        {row.travel !== "—"
                          ? row.travel
                          : `@${row.name.toLowerCase().replaceAll(/\s+/g, "-")}`}
                      </div>
                    </button>
                  </TableCell>
                  <TableCell className="py-3">
                    <div className="font-mono text-[11px] font-semibold text-foreground">
                      {row.code !== row.id ? row.code : row.detail}
                    </div>
                    <div className="mt-0.5 text-[10px] text-muted-foreground">
                      {row.detail !== "—" ? `a.n. ${row.detail}` : "—"}
                    </div>
                  </TableCell>
                  <TableCell className="py-3 text-[11.5px] font-bold text-emerald-600 dark:text-emerald-400">
                    {formatMoney(row.amount)}
                  </TableCell>
                  <TableCell className="py-3">
                    <span
                      className={cn(
                        "text-[11px] font-semibold",
                        rejected
                          ? "text-rose-500"
                          : approved
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-amber-600 dark:text-amber-400",
                      )}
                    >
                      {row.status}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 pr-3 text-right">
                    {waiting ? (
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setVerifyRow(row)}
                          className="h-7 gap-1 border-emerald-500/40 px-2 text-[11px] text-emerald-600 hover:bg-emerald-500/10"
                        >
                          <Check className="size-3" />
                          Verifikasi
                        </Button>
                        <Button
                          variant="outline"
                          size="icon-sm"
                          aria-label={`Tolak ${row.name}`}
                          onClick={() => setVerifyRow(row)}
                          className="border-rose-500/40 text-rose-500 hover:bg-rose-500/10"
                        >
                          <X className="size-3.5" />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onViewDetail(row)}
                        className="h-7 px-2 text-[11px] text-muted-foreground"
                      >
                        Detail
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}

            {paged.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={6}
                  className="h-24 text-center text-xs text-muted-foreground"
                >
                  {loading
                    ? "Memuat data..."
                    : "Belum ada pengajuan isi saldo pada filter ini."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <PaginationBar
        page={page}
        pageSize={pageSize}
        totalPages={totalPages}
        totalItems={filtered.length}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />

      <VerifyTopUpDialog
        row={verifyRow}
        onClose={() => setVerifyRow(null)}
        onApprove={(row, adjustedAmount, notes) =>
          onUpdateStatus(row, "Disetujui", { adjustedAmount, notes })
        }
        onReject={(row, reason) =>
          onUpdateStatus(row, "Ditolak", { notes: reason })
        }
      />
    </section>
  );
}
