"use client";

import { useMemo, useState } from "react";
import {
  Building2,
  Eye,
  MoreVertical,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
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
import { cn } from "@/lib/utils";
import type { Row } from "@/types/admin";

type HotelsViewProps = {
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
  onAddHotel: () => void;
  onViewDetail: (row: Row) => void;
  onEdit: (row: Row) => void;
  onDelete: (row: Row) => void;
};

export function HotelsView({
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
  onAddHotel,
  onViewDetail,
  onEdit,
  onDelete,
}: HotelsViewProps) {
  const [filterCity, setFilterCity] = useState("Semua Kota");
  const [filterStars, setFilterStars] = useState("Semua Bintang");

  const cities = useMemo(
    () =>
      Array.from(
        new Set(rows.map((row) => row.detail).filter((c) => c && c !== "—")),
      ),
    [rows],
  );
  const statuses = useMemo(
    () => Array.from(new Set(rows.map((row) => row.status))),
    [rows],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter((row) => {
      const stars = Math.max(0, Math.min(5, row.amount));
      return (
        (filterStatus === "Semua Status" || row.status === filterStatus) &&
        (filterCity === "Semua Kota" || row.detail === filterCity) &&
        (filterStars === "Semua Bintang" || String(stars) === filterStars) &&
        (!query ||
          row.name.toLowerCase().includes(query) ||
          row.detail.toLowerCase().includes(query) ||
          row.travel.toLowerCase().includes(query))
      );
    });
  }, [rows, filterStatus, filterCity, filterStars, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-xl font-bold tracking-tight text-foreground">
          Hotel
        </h1>
        <Button
          size="sm"
          onClick={onAddHotel}
          className="h-8 gap-1.5 rounded-lg bg-[#107c61] px-3 text-xs font-medium text-white hover:bg-[#0d6952] border-0"
        >
          <Plus className="size-3.5" />
          Tambah Hotel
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

      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari nama hotel..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-9 rounded-lg bg-card pl-9 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={filterCity} onValueChange={setFilterCity}>
            <SelectTrigger className="h-9 w-[140px] rounded-lg bg-card text-xs">
              <SelectValue placeholder="Semua Kota" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Semua Kota">Semua Kota</SelectItem>
              {cities.map((city) => (
                <SelectItem key={city} value={city}>
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filterStars} onValueChange={setFilterStars}>
            <SelectTrigger className="h-9 w-[145px] rounded-lg bg-card text-xs">
              <SelectValue placeholder="Semua Bintang" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Semua Bintang">Semua Bintang</SelectItem>
              {["5", "4", "3", "2", "1"].map((star) => (
                <SelectItem key={star} value={star}>
                  {star} Bintang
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
              <TableHead className="px-4">Hotel</TableHead>
              <TableHead>Kota</TableHead>
              <TableHead>Bintang</TableHead>
              <TableHead>Mitra Travel</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-16 text-right pr-4">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.map((row) => {
              const stars = row.amount >= 1 && row.amount <= 5 ? row.amount : 0;
              const isActive = !/nonaktif|tutup|batal/i.test(row.status);
              return (
                <TableRow key={row.id} className="hover:bg-muted/40">
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-14 shrink-0 place-items-center rounded-md border border-border bg-secondary text-muted-foreground">
                        <Building2 className="size-4" />
                      </div>
                      <span className="text-[11.5px] font-semibold text-foreground">
                        {row.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-[11.5px] text-foreground">
                    {row.detail}
                  </TableCell>
                  <TableCell>
                    {stars > 0 ? (
                      <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-foreground">
                        {stars}
                        <Star className="size-3.5 fill-amber-400 text-amber-400" />
                      </span>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell className="text-[11.5px] text-foreground">
                    {row.travel !== "—" ? row.travel : "Semua Travel"}
                  </TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        "text-[11px] font-semibold",
                        isActive
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-muted-foreground",
                      )}
                    >
                      {row.status}
                    </span>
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
                  colSpan={6}
                  className="h-24 text-center text-xs text-muted-foreground"
                >
                  {loading ? "Memuat data..." : "Belum ada data hotel tersimpan."}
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
