"use client";

import { useMemo } from "react";
import {
  ArrowDownToLine,
  Check,
  CheckCircle2,
  Clock,
  Search,
  SlidersHorizontal,
  Star,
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
import { cn } from "@/lib/utils";
import type { Row } from "@/types/admin";

type ReviewsViewProps = {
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

export function ReviewsView({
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
}: ReviewsViewProps) {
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
          row.travel.toLowerCase().includes(query)),
    );
  }, [rows, filterStatus, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  function handleExport() {
    const ok = exportRowsToCsv(
      filtered,
      [
        { key: "name", label: "Jamaah" },
        { key: "travel", label: "Agensi Travel" },
        { key: "category", label: "Paket Umrah" },
        { key: "detail", label: "Ulasan" },
        { key: "status", label: "Status" },
        { key: "date", label: "Tanggal" },
      ],
      "ulasan-pengguna",
    );
    if (!ok) onNotify("Belum ada data untuk diekspor.");
  }

  return (
    <section className="space-y-4">
      <h1 className="font-heading text-xl font-bold tracking-tight text-foreground">
        Ulasan Pengguna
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
            placeholder="Cari isi ulasan jamaah..."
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
                {filterStatus === "Semua Status" ? "Filter Ulasan" : filterStatus}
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
            size="sm"
            onClick={handleExport}
            className="h-9 gap-1.5 rounded-lg bg-[#107c61] px-3 text-xs font-medium text-white hover:bg-[#0d6952] border-0"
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
              <TableHead className="px-4">Jamaah</TableHead>
              <TableHead>Agensi Travel</TableHead>
              <TableHead>Paket Umrah</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead className="max-w-[260px]">Ulasan Jamaah</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead className="w-16 text-center">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.map((row) => {
              const rating = row.amount >= 1 && row.amount <= 5 ? row.amount : 5;
              const isPublished = /publik|aktif|setuju/i.test(row.status);
              return (
                <TableRow key={row.id} className="hover:bg-muted/40">
                  <TableCell className="px-4 py-3 text-[11.5px] font-semibold text-foreground">
                    {row.name}
                  </TableCell>
                  <TableCell className="text-[11.5px] font-semibold text-foreground">
                    {row.travel !== "—" ? row.travel : "—"}
                  </TableCell>
                  <TableCell className="max-w-[180px] truncate text-[11px] text-muted-foreground">
                    {row.category !== "—" && row.category !== "Umum"
                      ? row.category
                      : "—"}
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-bold text-foreground">
                      <Star className="size-3.5 fill-amber-400 text-amber-400" />
                      {rating}
                      <span className="font-normal text-muted-foreground">/5</span>
                    </span>
                  </TableCell>
                  <TableCell className="max-w-[260px] truncate text-[11px] text-foreground">
                    {row.detail}
                  </TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 text-[11px] font-semibold",
                        isPublished
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-amber-600 dark:text-amber-400",
                      )}
                    >
                      {isPublished ? (
                        <CheckCircle2 className="size-3.5" />
                      ) : (
                        <Clock className="size-3.5" />
                      )}
                      {row.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-[11px] text-muted-foreground">
                    {row.date}
                  </TableCell>
                  <TableCell className="text-center">
                    <Button
                      variant="outline"
                      size="icon-sm"
                      aria-label={`Kelola ${row.name}`}
                      onClick={() => onViewDetail(row)}
                    >
                      <SlidersHorizontal className="size-3.5" />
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
                  {loading ? "Memuat data..." : "Belum ada ulasan pengguna."}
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
