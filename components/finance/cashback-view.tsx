"use client";

import { useMemo } from "react";
import {
  ArrowDownToLine,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  Search,
  SlidersHorizontal,
  XCircle,
} from "lucide-react";
import { PaginationBar } from "@/components/data-table/pagination-bar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { exportRowsToCsv } from "@/lib/csv";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Row } from "@/types/admin";

type CashbackViewProps = {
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
  onViewDetail: (row: Row) => void;
  onNotify: (message: string) => void;
};

function statusMeta(status: string) {
  const lower = status.toLowerCase();
  if (lower.includes("batal") || lower.includes("tolak") || lower.includes("gagal")) {
    return { Icon: XCircle, className: "text-rose-500" };
  }
  if (lower.includes("cair") || lower.includes("selesai") || lower.includes("setuju") || lower.includes("lunas")) {
    return { Icon: CheckCircle2, className: "text-emerald-600 dark:text-emerald-400" };
  }
  return { Icon: Clock, className: "text-amber-600 dark:text-amber-400" };
}

export function CashbackView({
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
  onViewDetail,
  onNotify,
}: CashbackViewProps) {
  const statuses = useMemo(
    () => Array.from(new Set(rows.map((row) => row.status))),
    [rows],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter(
      (row) =>
        (filterStatus === "Semua Status" || row.status === filterStatus) &&
        (!query ||
          row.name.toLowerCase().includes(query) ||
          row.detail.toLowerCase().includes(query) ||
          row.travel.toLowerCase().includes(query) ||
          row.code.toLowerCase().includes(query)),
    );
  }, [rows, filterStatus, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  function handleExport() {
    const ok = exportRowsToCsv(
      filtered,
      [
        { key: "name", label: "Jamaah Penerima" },
        { key: "value", label: "Nominal Cashback" },
        { key: "travel", label: "Agensi" },
        { key: "code", label: "Kode Pesanan" },
        { key: "status", label: "Status" },
        { key: "date", label: "Tanggal" },
      ],
      "klaim-cashback-jamaah",
    );
    if (!ok) onNotify("Belum ada data untuk diekspor.");
  }

  return (
    <section className="space-y-4">
      <div>
        <h1 className="font-heading text-xl font-bold tracking-tight text-foreground">
          Klaim Cashback Jamaah
        </h1>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          Penyaluran langsung cashback ke rekening bank / tunai jamaah saat keberangkatan — tidak mengendap sebagai saldo dompet di platform.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
        >
          Gagal memuat data: {error}
        </div>
      )}

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari nama, email, bank..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-9 rounded-lg bg-card pl-9 text-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className={cn(
                  "h-9 gap-1.5 rounded-lg bg-card px-3 text-xs font-medium",
                  filterStatus !== "Semua Status" &&
                    "border-primary bg-accent text-accent-foreground",
                )}
              >
                <SlidersHorizontal className="size-3.5" />
                {filterStatus === "Semua Status"
                  ? "Filter Pencairan Dana"
                  : filterStatus}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-56 p-1.5">
              <p className="px-2 py-1.5 text-[10.5px] font-semibold text-muted-foreground">
                Filter Status Pencairan
              </p>
              {["Semua Status", ...statuses].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => onStatusChange(status)}
                  className={cn(
                    "flex h-8 w-full items-center justify-between rounded-md px-2 text-left text-xs transition-colors cursor-pointer",
                    filterStatus === status
                      ? "bg-accent font-semibold text-accent-foreground"
                      : "text-foreground hover:bg-secondary",
                  )}
                >
                  <span className="truncate">{status}</span>
                  {filterStatus === status && <Check className="size-3.5 shrink-0" />}
                </button>
              ))}
            </PopoverContent>
          </Popover>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            className="h-9 gap-1.5 rounded-lg bg-card px-3 text-xs font-medium"
          >
            <ArrowDownToLine className="size-3.5" />
            Export CSV
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden rounded-xl border-border shadow-none">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-4">Jamaah Penerima</TableHead>
              <TableHead>Metode & Rekening</TableHead>
              <TableHead>Nominal Cashback</TableHead>
              <TableHead>Agensi & Pesanan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead className="w-16 text-center">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.map((row) => {
              const meta = statusMeta(row.status);
              const StatusIcon = meta.Icon;

              return (
                <TableRow key={row.id} className="hover:bg-muted/40">
                  <TableCell className="px-4 py-3">
                    <div className="text-[11.5px] font-semibold text-foreground">
                      {row.name}
                    </div>
                    <div className="mt-0.5 text-[10px] text-muted-foreground">
                      {row.detail}
                    </div>
                  </TableCell>

                  <TableCell className="py-3">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/50 px-2 py-0.5 text-[10.5px] font-medium text-foreground">
                      <Building2 className="size-3 text-muted-foreground" />
                      Transfer Bank
                    </span>
                    <div className="mt-1 text-[10px] text-muted-foreground">
                      {row.category !== "—" && row.category !== "Umum"
                        ? row.category
                        : "Belum diisi jamaah / travel"}
                    </div>
                  </TableCell>

                  <TableCell className="py-3 text-[11.5px] font-bold text-emerald-600 dark:text-emerald-400">
                    {formatMoney(row.amount)}
                  </TableCell>

                  <TableCell className="py-3">
                    <div className="text-[11.5px] font-semibold text-foreground">
                      {row.travel !== "—" ? row.travel : "—"}
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                      {row.code !== row.id ? `#${row.code}` : "—"}
                    </div>
                  </TableCell>

                  <TableCell className="py-3">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 text-[11px] font-semibold",
                        meta.className,
                      )}
                    >
                      <StatusIcon className="size-3.5" />
                      {row.status}
                    </span>
                  </TableCell>

                  <TableCell className="py-3 text-[11px] text-foreground">
                    {row.date}
                  </TableCell>

                  <TableCell className="py-3 text-center">
                    <Button
                      variant="outline"
                      size="icon-sm"
                      aria-label={`Lihat ${row.name}`}
                      onClick={() => onViewDetail(row)}
                      className="rounded-md text-muted-foreground hover:border-primary hover:text-primary"
                    >
                      <Eye className="size-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}

            {paged.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={7}
                  className="h-24 text-center text-xs text-muted-foreground"
                >
                  {loading
                    ? "Memuat data..."
                    : "Belum ada klaim cashback jamaah."}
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
    </section>
  );
}
