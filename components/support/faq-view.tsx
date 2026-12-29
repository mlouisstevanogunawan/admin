"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  GripVertical,
  MoreVertical,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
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

type FaqViewProps = {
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
  onAddFaq: () => void;
  onTogglePublished: (row: Row, published: boolean) => void;
  onViewDetail: (row: Row) => void;
  onEdit: (row: Row) => void;
  onDelete: (row: Row) => void;
};

function categoryBadgeClass(category: string) {
  const lower = category.toLowerCase();
  if (lower.includes("dokumen")) return "border-orange-500/25 bg-orange-500/10 text-orange-600";
  if (lower.includes("perlengkapan")) return "border-teal-500/25 bg-teal-500/10 text-teal-600";
  if (lower.includes("manasik")) return "border-purple-500/25 bg-purple-500/10 text-purple-600";
  if (lower.includes("paket")) return "border-blue-500/25 bg-blue-500/10 text-blue-600";
  if (lower.includes("bayar")) return "border-emerald-500/25 bg-emerald-500/10 text-emerald-600";
  return "border-border bg-secondary text-muted-foreground";
}

export function FaqView({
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
  onAddFaq,
  onTogglePublished,
  onViewDetail,
  onEdit,
  onDelete,
}: FaqViewProps) {
  const [filterCategory, setFilterCategory] = useState("Semua Kategori");

  const categories = useMemo(
    () =>
      Array.from(
        new Set(rows.map((row) => row.category).filter((c) => c && c !== "—")),
      ),
    [rows],
  );
  const statuses = useMemo(
    () => Array.from(new Set(rows.map((row) => row.status))),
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
          FAQ
        </h1>
        <Button
          size="sm"
          onClick={onAddFaq}
          className="h-8 gap-1.5 rounded-lg bg-[#107c61] px-3 text-xs font-medium text-white hover:bg-[#0d6952] border-0"
        >
          <Plus className="size-3.5" />
          Tambah FAQ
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
            placeholder="Cari pertanyaan..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-9 rounded-lg bg-card pl-9 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="h-9 w-[155px] rounded-lg bg-card text-xs">
              <SelectValue placeholder="Semua Kategori" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Semua Kategori">Semua Kategori</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filterStatus} onValueChange={onStatusChange}>
            <SelectTrigger className="h-9 w-[140px] rounded-lg bg-card text-xs">
              <SelectValue placeholder="Semua Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Semua Status">Semua Status</SelectItem>
              {statuses.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="overflow-hidden rounded-xl border-border shadow-none">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-16 px-4">Urutan</TableHead>
              <TableHead className="w-14">No.</TableHead>
              <TableHead>Pertanyaan</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-center">Halaman Utama</TableHead>
              <TableHead className="w-16 text-right pr-4">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.map((row, index) => {
              const isPublished = /publik|setuju/i.test(row.status);
              const orderNo = (page - 1) * pageSize + index + 1;

              return (
                <TableRow key={row.id} className="hover:bg-muted/40">
                  <TableCell className="px-4">
                    <div className="inline-flex items-center gap-1 text-muted-foreground">
                      <GripVertical className="size-3.5" />
                      <div className="flex flex-col leading-none">
                        <ArrowUp className="size-2.5 opacity-60" />
                        <ArrowDown className="size-2.5 opacity-60" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-[11px] text-muted-foreground">
                    #{orderNo}
                  </TableCell>
                  <TableCell className="max-w-[340px] truncate py-3 text-[11.5px] font-semibold text-foreground">
                    {row.name}
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={cn(
                        "rounded-md border px-2 py-0.5 text-[10px]",
                        categoryBadgeClass(row.category),
                      )}
                    >
                      {row.category !== "—" ? row.category : "Umum"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={isPublished ? "success" : "warning"}
                      className="rounded-md px-2 py-0.5 text-[10px]"
                    >
                      {isPublished ? "Dipublikasikan" : row.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Switch
                      checked={isPublished}
                      aria-label={`Tampilkan ${row.name} di halaman utama`}
                      onCheckedChange={(checked) =>
                        onTogglePublished(row, checked)
                      }
                      className="data-[state=checked]:border-[#107c61] data-[state=checked]:bg-[#107c61]"
                    />
                  </TableCell>
                  <TableCell className="pr-3 text-right">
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
                  colSpan={7}
                  className="h-24 text-center text-xs text-muted-foreground"
                >
                  {loading ? "Memuat data..." : "Belum ada FAQ tersimpan."}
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
