"use client";

import { useMemo } from "react";
import {
  CheckCircle2,
  Eye,
  MoreVertical,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import { PaginationBar } from "@/components/data-table/pagination-bar";
import { KpiCard } from "@/components/shared/kpi-card";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getInitials } from "@/lib/format";
import type { Row } from "@/types/admin";

type TravelsViewProps = {
  rows: Row[];
  packageCountsByTravel: Record<string, number>;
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
};

export function TravelsView({
  rows,
  packageCountsByTravel,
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
}: TravelsViewProps) {
  const activeCount = rows.filter((row) =>
    /aktif|active|sah/i.test(row.status),
  ).length;
  const graceCount = rows.filter((row) =>
    /tenggang|grace|pending/i.test(row.status),
  ).length;
  const suspendedCount = rows.filter((row) =>
    /suspend|nonaktif|blokir|beku/i.test(row.status),
  ).length;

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

  return (
    <section className="space-y-4">
      <h1 className="font-heading text-xl font-bold tracking-tight text-foreground">
        Mitra Travel
      </h1>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
        >
          Gagal memuat data: {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <KpiCard label="Travel" value={String(rows.length)} />
        <KpiCard label="Aktif" value={String(activeCount)} />
        <KpiCard label="Masa Tenggang" value={String(graceCount)} />
        <KpiCard label="Suspended" value={String(suspendedCount)} />
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari nama travel, kota, atau email..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-9 rounded-lg bg-card pl-9 text-xs"
          />
        </div>

        <Select value={filterStatus} onValueChange={onStatusChange}>
          <SelectTrigger className="h-9 w-[150px] rounded-lg bg-card text-xs">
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

      <Card className="overflow-hidden rounded-xl border-border shadow-none">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-4">Travel</TableHead>
              <TableHead>Alamat</TableHead>
              <TableHead className="text-center">Total Paket</TableHead>
              <TableHead className="text-center">Legalitas</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-16 text-right pr-4">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.map((row) => {
              const packageCount =
                packageCountsByTravel[row.name.trim().toLowerCase()] ?? 0;
              const isVerified = /aktif|active|sah/i.test(row.status);

              return (
                <TableRow key={row.id} className="hover:bg-muted/40">
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="grid h-9 w-12 shrink-0 place-items-center rounded-md border border-border bg-background text-[10px] font-bold text-primary">
                        {getInitials(row.name)}
                      </div>
                      <span className="text-[11.5px] font-semibold text-foreground">
                        {row.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="py-3">
                    <div className="text-[11.5px] font-semibold text-foreground">
                      {row.detail !== "—" ? row.detail : "—"}
                    </div>
                    <div className="mt-0.5 text-[10px] text-muted-foreground">
                      {row.travel !== "—" ? row.travel : "—"}
                    </div>
                  </TableCell>
                  <TableCell className="py-3 text-center text-[11.5px] font-semibold text-foreground">
                    {packageCount}
                  </TableCell>
                  <TableCell className="py-3 text-center">
                    <CheckCircle2
                      className={
                        isVerified
                          ? "mx-auto size-4 text-emerald-500"
                          : "mx-auto size-4 text-muted-foreground/50"
                      }
                    />
                  </TableCell>
                  <TableCell className="py-3">
                    <Badge
                      variant={
                        /suspend|tolak|batal/i.test(row.status)
                          ? "destructive"
                          : /tenggang|pending|demo/i.test(row.status)
                            ? "warning"
                            : "success"
                      }
                      className="rounded-md px-2 py-0.5 text-[10px]"
                    >
                      {row.status}
                    </Badge>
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
                    : "Belum ada mitra travel tersimpan."}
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
