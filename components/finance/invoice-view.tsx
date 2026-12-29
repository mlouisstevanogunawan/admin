"use client";

import { useMemo } from "react";
import { Check, Eye, Plus, Search, SlidersHorizontal } from "lucide-react";
import { PaginationBar } from "@/components/data-table/pagination-bar";
import { StatusBadge } from "@/components/shared/status-badge";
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
import { cn } from "@/lib/utils";
import type { Row } from "@/types/admin";

type InvoiceViewProps = {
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
  onCreateInvoice: () => void;
  onViewDetail: (row: Row) => void;
};

export function InvoiceView({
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
  onCreateInvoice,
  onViewDetail,
}: InvoiceViewProps) {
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
          row.code.toLowerCase().includes(query) ||
          row.name.toLowerCase().includes(query) ||
          row.detail.toLowerCase().includes(query)),
    );
  }, [rows, filterStatus, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-xl font-bold tracking-tight text-foreground">
          Invoice
        </h1>
        <Button
          size="sm"
          onClick={onCreateInvoice}
          className="h-8 gap-1.5 rounded-lg bg-[#107c61] px-3 text-xs font-medium text-white hover:bg-[#0d6952] border-0"
        >
          <Plus className="size-3.5" />
          Buat Invoice
        </Button>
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
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari no. invoice..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-9 rounded-lg bg-card pl-9 text-xs"
          />
        </div>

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
              {filterStatus === "Semua Status" ? "Filter Invoice" : filterStatus}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-52 p-1.5">
            <p className="px-2 py-1.5 text-[10.5px] font-semibold text-muted-foreground">
              Filter Status Invoice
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
      </div>

      <Card className="overflow-hidden rounded-xl border-border shadow-none">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-4">No. Faktur</TableHead>
              <TableHead>Jamaah</TableHead>
              <TableHead>Jumlah</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-20">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="px-4 font-mono text-[11px] font-semibold text-foreground">
                  {row.code}
                </TableCell>
                <TableCell className="text-foreground">{row.detail}</TableCell>
                <TableCell className="font-semibold text-foreground">
                  {row.value}
                </TableCell>
                <TableCell>{row.date}</TableCell>
                <TableCell>
                  <StatusBadge value={row.status} />
                </TableCell>
                <TableCell>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label={`Lihat ${row.code}`}
                    onClick={() => onViewDetail(row)}
                  >
                    <Eye className="size-3.5" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}

            {paged.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={6}
                  className="h-24 text-center text-xs text-muted-foreground"
                >
                  {loading ? "Memuat data..." : "Tidak ada data."}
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
