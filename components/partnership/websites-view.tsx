"use client";

import { useMemo } from "react";
import { ExternalLink, Globe, Search } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Row } from "@/types/admin";

type WebsitesViewProps = {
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
  onToggleMaintenance: (row: Row, nextMaintenance: boolean) => void;
  onViewDetail: (row: Row) => void;
};

function slugify(value: string) {
  return value.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replaceAll(/^-|-$/g, "");
}

function isMaintenanceStatus(status: string) {
  return /maint|pemeliharaan|offline|nonaktif/i.test(status);
}

export function WebsitesView({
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
  onToggleMaintenance,
  onViewDetail,
}: WebsitesViewProps) {
  const templates = useMemo(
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
        (filterStatus === "Semua Status" || row.category === filterStatus) &&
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
        Kelola Website Travel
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
            placeholder="Cari nama travel, subdomain, atau domain..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-9 rounded-lg bg-card pl-9 text-xs"
          />
        </div>

        <Select value={filterStatus} onValueChange={onStatusChange}>
          <SelectTrigger className="h-9 w-[180px] rounded-lg bg-card text-xs">
            <SelectValue placeholder="Semua Template Tema" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Semua Status">Semua Template Tema</SelectItem>
            {templates.map((template) => (
              <SelectItem key={template} value={template}>
                {template}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card className="overflow-hidden rounded-xl border-border shadow-none">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-4">Agensi Travel</TableHead>
              <TableHead>Subdomain Platform</TableHead>
              <TableHead>Custom Domain</TableHead>
              <TableHead>Template Tema</TableHead>
              <TableHead>Mode Pemeliharaan</TableHead>
              <TableHead className="w-16 text-center">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.map((row) => {
              const maintenance = isMaintenanceStatus(row.status);
              const subdomain =
                row.detail && row.detail !== "—"
                  ? row.detail
                  : `${slugify(row.name)}.umrohq.com`;

              return (
                <TableRow key={row.id} className="hover:bg-muted/40">
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="grid size-8 shrink-0 place-items-center rounded-full border border-border bg-secondary text-[10px] font-bold text-primary">
                        {getInitials(row.name)}
                      </div>
                      <span className="truncate text-[11.5px] font-semibold text-foreground">
                        {row.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="py-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-blue-600 dark:text-blue-400">
                      <Globe className="size-3.5 shrink-0" />
                      {subdomain}
                    </span>
                  </TableCell>
                  <TableCell className="py-3">
                    {row.travel && row.travel !== "—" ? (
                      <span className="font-mono text-[11px] text-foreground">
                        {row.travel}
                      </span>
                    ) : (
                      <Badge
                        variant="secondary"
                        className="rounded-md px-2 py-0.5 text-[10px] font-normal"
                      >
                        Belum Diatur
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="py-3">
                    <div className="text-[11px] font-semibold text-foreground">
                      {row.category && row.category !== "—" && row.category !== "Umum"
                        ? row.category
                        : "Elegant"}
                    </div>
                    <Badge
                      variant="outline"
                      className="mt-0.5 rounded px-1.5 py-0 text-[9px]"
                    >
                      Premium
                    </Badge>
                  </TableCell>
                  <TableCell className="py-3">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={maintenance}
                        aria-label={`Mode pemeliharaan ${row.name}`}
                        onCheckedChange={(checked) =>
                          onToggleMaintenance(row, checked)
                        }
                      />
                      <span
                        className={cn(
                          "text-[11px] font-semibold",
                          maintenance
                            ? "text-amber-600 dark:text-amber-400"
                            : "text-emerald-600 dark:text-emerald-400",
                        )}
                      >
                        {maintenance ? "Maintenance" : "Online"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="py-3 text-center">
                    <Button
                      variant="outline"
                      size="icon-sm"
                      aria-label={`Lihat ${row.name}`}
                      onClick={() => onViewDetail(row)}
                      className="rounded-md text-muted-foreground hover:border-primary hover:text-primary"
                    >
                      <ExternalLink className="size-3.5" />
                    </Button>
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
                    : "Belum ada website travel tersimpan."}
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
