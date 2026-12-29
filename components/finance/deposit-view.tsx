"use client";

import { useMemo } from "react";
import {
  AlertTriangle,
  ArrowDownToLine,
  CheckCircle2,
  Eye,
  MoreVertical,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import { PaginationBar } from "@/components/data-table/pagination-bar";
import { KpiCard } from "@/components/shared/kpi-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { exportRowsToCsv } from "@/lib/csv";
import { formatCompactMoney, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Row } from "@/types/admin";

type DepositViewProps = {
  rows: Row[];
  holdBalanceTotal?: number;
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
  onEdit: (row: Row) => void;
  onDelete: (row: Row) => void;
  onNotify: (message: string) => void;
};

const MIN_OPERATIONAL_BALANCE = 10_000_000;

function isLowBalance(row: Row) {
  return (
    row.status.toLowerCase().includes("low") ||
    row.status.toLowerCase().includes("warning") ||
    row.status.toLowerCase().includes("rendah") ||
    row.amount < MIN_OPERATIONAL_BALANCE
  );
}

const MUTATION_TYPES = [
  { key: "topup", label: "topup", desc: "Fisik (+), Hold tetap", timing: "Top-up disetujui" },
  { key: "commission_hold", label: "commission_hold", desc: "Fisik tetap, Hold (+)", timing: "Setoran awal MP paid" },
  { key: "commission_released", label: "commission_released", desc: "Fisik tetap, Hold (-)", timing: "Booking MP batal" },
  { key: "commission_hold_adjusted", label: "commission_hold_adjusted", desc: "Fisik tetap, Hold (+/-)", timing: "Reschedule beda komisi" },
  { key: "commission_settled", label: "commission_settled", desc: "Fisik (-), Hold (-)", timing: "Paket ongoing" },
];

export function DepositView({
  rows,
  holdBalanceTotal = 0,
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
  onEdit,
  onDelete,
  onNotify,
}: DepositViewProps) {
  const totalBalance = rows.reduce((sum, row) => sum + row.amount, 0);
  const effectiveBalance = totalBalance - holdBalanceTotal;
  const lowBalanceCount = rows.filter(isLowBalance).length;
  const safeBalanceCount = Math.max(0, rows.length - lowBalanceCount);

  const now = new Date();
  const mutationsThisMonth = rows.filter((row) => {
    if (!row.createdAt) return false;
    const d = new Date(row.createdAt);
    return (
      d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    );
  }).length;

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter((row) => {
      const matchStatus =
        filterStatus === "Semua Status" ||
        (filterStatus === "Saldo Rendah" ? isLowBalance(row) : row.status === filterStatus);
      const matchSearch =
        !query ||
        row.name.toLowerCase().includes(query) ||
        row.detail.toLowerCase().includes(query);
      return matchStatus && matchSearch;
    });
  }, [rows, filterStatus, search]);

  const statuses = useMemo(
    () => Array.from(new Set(rows.map((row) => row.status))),
    [rows],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  function handleExport() {
    const ok = exportRowsToCsv(
      filtered,
      [
        { key: "name", label: "Agensi Travel" },
        { key: "value", label: "Saldo Deposit" },
        { key: "status", label: "Status Saldo" },
        { key: "date", label: "Tanggal" },
      ],
      "deposit-mutasi-travel",
    );
    if (!ok) onNotify("Belum ada data untuk diekspor.");
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-xl font-bold tracking-tight text-foreground">
            Deposit & Mutasi Travel
          </h1>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Khusus saldo deposit Mitra Travel Agency untuk pemotongan komisi platform — platform tidak menyimpan dompet jamaah.
          </p>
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

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <KpiCard label="Saldo Fisik (balance)" value={formatCompactMoney(totalBalance)} />
        <KpiCard label="Saldo Ditahan (hold)" value={formatCompactMoney(holdBalanceTotal)} />
        <KpiCard label="Saldo Efektif (Tersedia)" value={formatCompactMoney(effectiveBalance)} />
        <KpiCard label="Mitra Saldo Rendah" value={String(lowBalanceCount)} />
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari agensi travel..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-9 rounded-lg bg-card pl-9 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={filterStatus} onValueChange={onStatusChange}>
            <SelectTrigger className="h-9 flex-1 sm:w-[150px] sm:flex-none rounded-lg bg-card text-xs">
              <SelectValue placeholder="Semua Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Semua Status">Semua Status</SelectItem>
              <SelectItem value="Saldo Rendah">Saldo Rendah</SelectItem>
              {statuses.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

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
              <TableHead className="px-4">Agensi Travel</TableHead>
              <TableHead>Saldo Deposit</TableHead>
              <TableHead>Batas Min. Operasional</TableHead>
              <TableHead>Status Saldo</TableHead>
              <TableHead className="w-16 text-right pr-4">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.map((row) => {
              const warning = isLowBalance(row);
              return (
                <TableRow key={row.id} className="hover:bg-muted/40">
                  <TableCell className="px-4 py-3">
                    <div className="text-[11.5px] font-semibold text-foreground">
                      {row.name}
                    </div>
                    <div className="mt-0.5 text-[10px] text-muted-foreground">
                      {row.detail !== "—" ? row.detail : `@${row.name.toLowerCase().replaceAll(/\s+/g, "-")}`}
                    </div>
                  </TableCell>

                  <TableCell className="py-3">
                    <div
                      className={cn(
                        "text-[11.5px] font-bold",
                        row.amount <= 0
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-emerald-600 dark:text-emerald-400",
                      )}
                    >
                      {formatMoney(row.amount)}
                    </div>
                    <div className="mt-0.5 text-[10px] text-muted-foreground">
                      Min: {formatMoney(MIN_OPERATIONAL_BALANCE)}
                    </div>
                  </TableCell>

                  <TableCell className="py-3 text-[11.5px] text-foreground">
                    {formatMoney(MIN_OPERATIONAL_BALANCE)}
                  </TableCell>

                  <TableCell className="py-3">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 text-[11px] font-semibold",
                        warning
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-emerald-600 dark:text-emerald-400",
                      )}
                    >
                      {warning ? (
                        <AlertTriangle className="size-3.5" />
                      ) : (
                        <CheckCircle2 className="size-3.5" />
                      )}
                      {warning && row.status === "Aktif"
                        ? "Warning (Low Balance)"
                        : row.status}
                    </span>
                  </TableCell>

                  <TableCell className="py-3 pr-3 text-right">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Aksi ${row.name}`}
                        >
                          <MoreVertical className="size-3.5" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent align="end" className="w-40 p-1">
                        <button
                          type="button"
                          onClick={() => onViewDetail(row)}
                          className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-xs text-foreground hover:bg-secondary cursor-pointer"
                        >
                          <Eye className="size-3.5 text-muted-foreground" />
                          Detail
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(row)}
                          className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-xs text-foreground hover:bg-secondary cursor-pointer"
                        >
                          <Pencil className="size-3.5 text-muted-foreground" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(row)}
                          className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-xs text-destructive hover:bg-destructive/10 cursor-pointer"
                        >
                          <Trash2 className="size-3.5" />
                          Hapus
                        </button>
                      </PopoverContent>
                    </Popover>
                  </TableCell>
                </TableRow>
              );
            })}

            {paged.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={5}
                  className="h-24 text-center text-xs text-muted-foreground"
                >
                  {loading
                    ? "Memuat data..."
                    : "Belum ada data deposit travel tersimpan."}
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

      <Card className="rounded-xl border-border p-4 shadow-none">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-xs font-semibold text-foreground">
            Referensi Tipe Mutasi Deposit Mitra
          </h2>
          <span className="text-[10.5px] text-muted-foreground">
            {safeBalanceCount} mitra aman · {mutationsThisMonth} mutasi bulan ini
          </span>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {MUTATION_TYPES.map((item) => (
            <div
              key={item.key}
              className="rounded-lg border border-border bg-muted/30 p-2.5 text-[10.5px]"
            >
              <code className="font-mono text-[10px] font-semibold text-foreground">
                {item.label}
              </code>
              <p className="mt-1 font-medium text-primary">{item.desc}</p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">{item.timing}</p>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
}
