"use client";

import { useMemo } from "react";
import {
  ArrowDownToLine,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  Lock,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { PaginationBar } from "@/components/data-table/pagination-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { exportRowsToCsv } from "@/lib/csv";
import { cn } from "@/lib/utils";
import type { Row } from "@/types/admin";

type ComplaintsViewProps = {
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
  canToggleHold?: boolean;
  onToggleHoldDeposit: (row: Row, nextHold: boolean) => void;
  onViewDetail: (row: Row) => void;
  onNotify: (message: string) => void;
};

function severityInfo(row: Row) {
  const text = `${row.category} ${row.detail} ${row.status}`.toLowerCase();
  if (text.includes("tinggi") || text.includes("hold") || text.includes("sengketa")) {
    return { label: "Tinggi", className: "text-rose-500 font-semibold" };
  }
  if (text.includes("rendah")) {
    return {
      label: "Rendah",
      className:
        "inline-flex rounded border border-border px-2 py-0.5 text-[10px] font-medium text-foreground",
    };
  }
  return { label: "Sedang", className: "text-amber-600 dark:text-amber-400 font-semibold" };
}

export function ComplaintsView({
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
  canToggleHold = true,
  onToggleHoldDeposit,
  onViewDetail,
  onNotify,
}: ComplaintsViewProps) {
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
          row.category.toLowerCase().includes(query)),
    );
  }, [rows, filterStatus, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  function handleExport() {
    const ok = exportRowsToCsv(
      filtered,
      [
        { key: "category", label: "Kategori" },
        { key: "name", label: "Jamaah Pelapor" },
        { key: "travel", label: "Agensi Terlapor" },
        { key: "status", label: "Status" },
        { key: "date", label: "Tanggal" },
      ],
      "keluhan-pelanggan",
    );
    if (!ok) onNotify("Belum ada data untuk diekspor.");
  }

  return (
    <section className="space-y-4">
      <h1 className="font-heading text-xl font-bold tracking-tight text-foreground">
        Daftar keluhan pelanggan
      </h1>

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
            placeholder="Cari komplain, travel, jamaah..."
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
                {filterStatus === "Semua Status" ? "Filter Komplain" : filterStatus}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-52 p-1.5">
              {["Semua Status", ...statuses].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => onStatusChange(status)}
                  className={cn(
                    "flex h-8 w-full items-center justify-between rounded-md px-2 text-left text-xs cursor-pointer",
                    filterStatus === status
                      ? "bg-accent font-semibold text-accent-foreground"
                      : "text-foreground hover:bg-secondary",
                  )}
                >
                  <span className="truncate">{status}</span>
                  {filterStatus === status && <Check className="size-3.5" />}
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
              <TableHead className="px-4">Komplain & Kategori</TableHead>
              <TableHead>Jamaah Pelapor</TableHead>
              <TableHead>Agensi Terlapor</TableHead>
              <TableHead>Tingkat Keparahan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-center">Hold Deposit</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead className="w-16 text-center">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.map((row) => {
              const sev = severityInfo(row);
              const isHold = /\[hold deposit\]|hold deposit|sengketa/i.test(
                `${row.detail} ${row.category}`,
              );
              const isDone = /selesai|ditutup|resolved/i.test(row.status);

              return (
                <TableRow key={row.id} className="hover:bg-muted/40">
                  <TableCell className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] text-foreground">
                        {row.category !== "—" && row.category !== "Umum"
                          ? row.category
                          : row.detail}
                      </span>
                      {isHold && (
                        <Badge variant="destructive" className="gap-1 rounded px-1.5 py-0 text-[9.5px]">
                          <Lock className="size-2.5" />
                          Hold Deposit
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="py-3">
                    <div className="text-[11.5px] font-semibold text-foreground">
                      {row.name}
                    </div>
                    <div className="mt-0.5 text-[10px] text-muted-foreground">
                      {row.detail !== "—" ? row.detail : "—"}
                    </div>
                  </TableCell>
                  <TableCell className="py-3 text-[11.5px] font-semibold text-foreground">
                    {row.travel !== "—" ? row.travel : "—"}
                  </TableCell>
                  <TableCell className="py-3 text-[11px]">
                    <span className={sev.className}>{sev.label}</span>
                  </TableCell>
                  <TableCell className="py-3">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 text-[11px] font-semibold",
                        isDone
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-amber-600 dark:text-amber-400",
                      )}
                    >
                      {isDone ? (
                        <CheckCircle2 className="size-3.5" />
                      ) : (
                        <Clock className="size-3.5" />
                      )}
                      {row.status}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 text-center">
                    <Switch
                      checked={isHold}
                      disabled={!canToggleHold}
                      aria-label={`Hold deposit ${row.name}`}
                      onCheckedChange={(checked) =>
                        onToggleHoldDeposit(row, checked)
                      }
                      className="data-[state=checked]:border-rose-500 data-[state=checked]:bg-rose-500"
                    />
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
                  colSpan={8}
                  className="h-24 text-center text-xs text-muted-foreground"
                >
                  {loading ? "Memuat data..." : "Belum ada keluhan pelanggan."}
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
