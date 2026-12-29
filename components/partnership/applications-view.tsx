"use client";

import { useMemo } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { PaginationBar } from "@/components/data-table/pagination-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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

type ApplicationsViewProps = {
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
  onReview: (row: Row) => void;
};

function applicationBadgeVariant(status: string) {
  const lower = status.toLowerCase();
  if (lower.includes("tolak") || lower.includes("batal")) return "destructive" as const;
  if (lower.includes("setuju") || lower.includes("aktif") || lower.includes("terima")) {
    return "success" as const;
  }
  return "outline" as const;
}

export function ApplicationsView({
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
  onReview,
}: ApplicationsViewProps) {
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

  return (
    <section className="space-y-4">
      <h1 className="font-heading text-xl font-bold tracking-tight text-foreground">
        Pengajuan Mitra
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
            placeholder="Cari nama travel, biro, atau PT..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-9 rounded-lg bg-card pl-9 text-xs"
          />
        </div>

        <Select value={filterStatus} onValueChange={onStatusChange}>
          <SelectTrigger className="h-9 w-[165px] rounded-lg bg-card text-xs">
            <SelectValue placeholder="Semua Pengajuan" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Semua Status">Semua Pengajuan</SelectItem>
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
              <TableHead>PIC</TableHead>
              <TableHead>PPIU</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Kontak</TableHead>
              <TableHead>Pengajuan</TableHead>
              <TableHead className="w-28 text-right pr-4">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.map((row) => (
              <TableRow key={row.id} className="hover:bg-muted/40">
                <TableCell className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="grid h-9 w-12 shrink-0 place-items-center rounded-md border border-border bg-background text-[10px] font-bold text-primary">
                      {getInitials(row.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-[11.5px] font-semibold text-foreground">
                        {row.name}
                      </div>
                      <div className="truncate text-[10px] text-muted-foreground">
                        {row.detail !== "—" ? row.detail : `PT. ${row.name}`}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-[11.5px] font-medium text-foreground">
                  {row.travel !== "—" ? row.travel : "—"}
                </TableCell>
                <TableCell className="font-mono text-[11px] font-semibold text-foreground">
                  {row.code !== row.id ? row.code : "—"}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={applicationBadgeVariant(row.status)}
                    className="rounded-md px-2 py-0.5 text-[10px]"
                  >
                    {row.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="text-[11px] font-medium text-foreground">
                    {row.category !== "—" && row.category !== "Umum"
                      ? row.category
                      : "—"}
                  </div>
                </TableCell>
                <TableCell className="text-[11px] text-muted-foreground">
                  {row.date}
                </TableCell>
                <TableCell className="pr-3 text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onReview(row)}
                    className="h-7 gap-1 rounded-md px-2.5 text-[11px] font-medium"
                  >
                    Tinjau
                    <ArrowUpRight className="size-3" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}

            {paged.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={7}
                  className="h-24 text-center text-xs text-muted-foreground"
                >
                  {loading
                    ? "Memuat data..."
                    : "Belum ada pengajuan mitra."}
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
