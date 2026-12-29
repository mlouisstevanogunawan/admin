"use client";

import { useMemo } from "react";
import {
  ArrowDownToLine,
  Check,
  Eye,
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

type ActivityLogsViewProps = {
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

function actionBadgeClass(action: string) {
  const upper = action.toUpperCase();
  if (upper.includes("CREATE") || upper.includes("TAMBAH")) {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-600";
  }
  if (upper.includes("DELETE") || upper.includes("HAPUS")) {
    return "border-rose-500/30 bg-rose-500/10 text-rose-500";
  }
  return "border-border bg-background text-foreground";
}

export function ActivityLogsView({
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
}: ActivityLogsViewProps) {
  const actions = useMemo(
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
          row.category.toLowerCase().includes(query)),
    );
  }, [rows, filterStatus, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  function handleExport() {
    const ok = exportRowsToCsv(
      filtered,
      [
        { key: "name", label: "Deskripsi" },
        { key: "detail", label: "Aktor" },
        { key: "status", label: "Aksi" },
        { key: "category", label: "Entity" },
        { key: "date", label: "Kapan" },
      ],
      "log-aktivitas",
    );
    if (!ok) onNotify("Belum ada data untuk diekspor.");
  }

  return (
    <section className="space-y-4">
      <h1 className="font-heading text-xl font-bold tracking-tight text-foreground">
        Log Aktivitas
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
            placeholder="Cari deskripsi aktivitas..."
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
                  ? "Filter Log Aktivitas"
                  : filterStatus}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-52 p-1.5">
              {["Semua Status", ...actions].map((action) => (
                <button
                  key={action}
                  type="button"
                  onClick={() => onStatusChange(action)}
                  className={cn(
                    "flex h-8 w-full items-center justify-between rounded-md px-2 text-left text-xs cursor-pointer",
                    filterStatus === action
                      ? "bg-accent font-semibold text-accent-foreground"
                      : "text-foreground hover:bg-secondary",
                  )}
                >
                  <span className="truncate">{action}</span>
                  {filterStatus === action && <Check className="size-3.5" />}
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
              <TableHead className="px-4">Deskripsi</TableHead>
              <TableHead>Aktor</TableHead>
              <TableHead>Aksi</TableHead>
              <TableHead>Entity</TableHead>
              <TableHead>Kapan</TableHead>
              <TableHead className="w-16 text-center">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.map((row) => (
              <TableRow key={row.id} className="hover:bg-muted/40">
                <TableCell className="max-w-[440px] truncate px-4 py-3 text-[11.5px] font-medium text-foreground">
                  {row.name}
                </TableCell>
                <TableCell className="text-[11px] font-medium text-foreground">
                  {row.detail !== "—" ? row.detail : "Sistem"}
                </TableCell>
                <TableCell>
                  <Badge
                    className={cn(
                      "rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase",
                      actionBadgeClass(row.status),
                    )}
                  >
                    {row.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className="rounded-md px-2 py-0.5 text-[10px] font-normal"
                  >
                    {row.category !== "—" ? row.category : "Sistem"}
                  </Badge>
                </TableCell>
                <TableCell className="text-[11px] text-muted-foreground">
                  {row.date}
                </TableCell>
                <TableCell className="text-center">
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
            ))}

            {paged.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={6}
                  className="h-24 text-center text-xs text-muted-foreground"
                >
                  {loading ? "Memuat data..." : "Belum ada log aktivitas."}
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
