"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Eye,
  Filter,
  MoreVertical,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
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

type PackagesViewProps = {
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
  onAddPackage: () => void;
  onViewDetail: (row: Row) => void;
  onEdit: (row: Row) => void;
  onDelete: (row: Row) => void;
};

function packageStatusClass(status: string) {
  const lower = status.toLowerCase();
  if (lower.includes("selesai")) return "text-purple-600 dark:text-purple-400";
  if (lower.includes("nonaktif") || lower.includes("batal") || lower.includes("habis")) {
    return "text-rose-500";
  }
  if (lower.includes("demo") || lower.includes("draft")) {
    return "text-amber-600 dark:text-amber-400";
  }
  return "text-emerald-600 dark:text-emerald-400";
}

export function PackagesView({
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
  onAddPackage,
  onViewDetail,
  onEdit,
  onDelete,
}: PackagesViewProps) {
  const [filterCategory, setFilterCategory] = useState("Semua Kategori");

  const statuses = useMemo(
    () => Array.from(new Set(rows.map((row) => row.status))),
    [rows],
  );
  const categories = useMemo(
    () =>
      Array.from(
        new Set(rows.map((row) => row.category).filter((c) => c && c !== "—")),
      ),
    [rows],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter(
      (row) =>
        (filterStatus === "Semua Status" || row.status === filterStatus) &&
        (filterCategory === "Semua Kategori" ||
          row.category === filterCategory) &&
        (!query ||
          row.name.toLowerCase().includes(query) ||
          row.detail.toLowerCase().includes(query) ||
          row.category.toLowerCase().includes(query)),
    );
  }, [rows, filterStatus, filterCategory, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-xl font-bold tracking-tight text-foreground">
          Paket Umrah
        </h1>
        <Button
          size="sm"
          onClick={onAddPackage}
          className="h-8 gap-1.5 rounded-lg bg-[#107c61] px-3 text-xs font-medium text-white hover:bg-[#0d6952] border-0"
        >
          <Plus className="size-3.5" />
          Tambah Paket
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
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari paket atau travel..."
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
                <Filter className="size-3.5 text-muted-foreground" />
                {filterStatus === "Semua Status" ? "Status" : filterStatus}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-48 p-1.5">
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

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className={cn(
                  "h-9 gap-1.5 rounded-lg bg-card px-3 text-xs font-medium",
                  filterCategory !== "Semua Kategori" &&
                    "border-primary bg-accent text-accent-foreground",
                )}
              >
                <Filter className="size-3.5 text-muted-foreground" />
                {filterCategory === "Semua Kategori"
                  ? "Kategori"
                  : filterCategory}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-48 p-1.5">
              {["Semua Kategori", ...categories].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCategory(cat)}
                  className={cn(
                    "flex h-8 w-full items-center justify-between rounded-md px-2 text-left text-xs cursor-pointer",
                    filterCategory === cat
                      ? "bg-accent font-semibold text-accent-foreground"
                      : "text-foreground hover:bg-secondary",
                  )}
                >
                  <span className="truncate">{cat}</span>
                  {filterCategory === cat && <Check className="size-3.5" />}
                </button>
              ))}
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <Card className="overflow-hidden rounded-xl border-border shadow-none">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-4">Paket</TableHead>
              <TableHead>Biaya</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-44">Kuota</TableHead>
              <TableHead className="w-16 text-right pr-4">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.map((row) => {
              const quota = row.packageDetails?.quota ?? 0;
              const seats = row.packageDetails?.seats ?? 0;
              const filled = Math.max(0, quota - seats);
              const percent = quota > 0 ? Math.min(100, Math.round((filled / quota) * 100)) : 0;
              const cashback = row.packageDetails?.cashback ?? 0;
              const image = row.packageDetails?.image;

              return (
                <TableRow key={row.id} className="hover:bg-muted/40">
                  <TableCell className="max-w-[290px] px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="grid h-11 w-16 shrink-0 place-items-center overflow-hidden rounded-md border border-border bg-secondary">
                        {image ? (
                          <img
                            src={image}
                            alt={row.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package className="size-4 text-muted-foreground" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-[11.5px] font-semibold text-foreground">
                          {row.name}
                        </div>
                        <div className="mt-0.5 truncate text-[10px] text-muted-foreground">
                          {row.detail}
                        </div>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="py-3">
                    <div className="text-[11.5px] font-semibold text-foreground">
                      {formatMoney(row.amount)}
                    </div>
                    {cashback > 0 && (
                      <div className="mt-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                        Cashback: {formatMoney(cashback)}
                      </div>
                    )}
                  </TableCell>

                  <TableCell className="py-3">
                    <Badge
                      variant="outline"
                      className="rounded-md px-2 py-0.5 text-[10px] font-normal"
                    >
                      {row.category}
                    </Badge>
                  </TableCell>

                  <TableCell className="py-3">
                    <span
                      className={cn(
                        "text-[11px] font-semibold",
                        packageStatusClass(row.status),
                      )}
                    >
                      {row.status}
                    </span>
                  </TableCell>

                  <TableCell className="py-3">
                    <div className="flex items-center justify-between text-[10.5px]">
                      <span className="font-semibold text-foreground">
                        {filled} / {quota}
                      </span>
                      <span className="text-muted-foreground">{percent}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-[#107c61] transition-all"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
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
                  colSpan={6}
                  className="h-24 text-center text-xs text-muted-foreground"
                >
                  {loading
                    ? "Memuat data..."
                    : "Belum ada paket umrah tersimpan."}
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
