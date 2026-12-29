"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FileText,
  Search,
} from "lucide-react";
import { PaginationBar } from "@/components/data-table/pagination-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { cn } from "@/lib/utils";
import type { Row } from "@/types/admin";

type DocumentsViewProps = {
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
};

function slugify(value: string) {
  return value.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replaceAll(/^-|-$/g, "");
}

function docStatusColor(status: string) {
  const lower = status.toLowerCase();
  if (lower.includes("tolak") || lower.includes("kedaluwarsa") || lower.includes("batal")) {
    return "text-rose-500";
  }
  if (lower.includes("verifikasi") && !lower.includes("belum")) {
    return "text-emerald-600 dark:text-emerald-400";
  }
  return "text-amber-600 dark:text-amber-400";
}

export function DocumentsView({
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
}: DocumentsViewProps) {
  const [docType, setDocType] = useState("Semua Jenis");

  const docTypes = useMemo(
    () => Array.from(new Set(rows.map((row) => row.category).filter((c) => c && c !== "—"))),
    [rows],
  );
  const statuses = useMemo(
    () => Array.from(new Set(rows.map((row) => row.status))),
    [rows],
  );

  const waitingCount = rows.filter((row) => /tunggu|review|pending/i.test(row.status)).length;
  const verifiedCount = rows.filter(
    (row) => /terverifikasi|sah|aktif|setuju/i.test(row.status),
  ).length;
  const expiredCount = rows.filter((row) => /kedaluwarsa|perhatian|tolak/i.test(row.status)).length;

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter(
      (row) =>
        (filterStatus === "Semua Status" || row.status === filterStatus) &&
        (docType === "Semua Jenis" || row.category === docType) &&
        (!query ||
          row.name.toLowerCase().includes(query) ||
          row.detail.toLowerCase().includes(query) ||
          row.code.toLowerCase().includes(query)),
    );
  }, [rows, filterStatus, docType, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const kpis = [
    {
      label: "Total Dokumen",
      value: rows.length,
      tag: "Dokumen",
      tagClass: "border-border bg-secondary text-muted-foreground",
      valueClass: "text-foreground",
      Icon: FileText,
    },
    {
      label: "Menunggu Review",
      value: waitingCount,
      tag: "Review",
      tagClass: "border-amber-500/25 bg-amber-500/10 text-amber-600",
      valueClass: "text-amber-600 dark:text-amber-400",
      Icon: Clock,
    },
    {
      label: "Terverifikasi",
      value: verifiedCount,
      tag: "Sah",
      tagClass: "border-emerald-500/25 bg-emerald-500/10 text-emerald-600",
      valueClass: "text-emerald-600 dark:text-emerald-400",
      Icon: CheckCircle2,
    },
    {
      label: "Kedaluwarsa / Perlu Perhatian",
      value: expiredCount,
      tag: "Perhatian",
      tagClass: "border-rose-500/25 bg-rose-500/10 text-rose-500",
      valueClass: "text-rose-500",
      Icon: AlertTriangle,
    },
  ];

  return (
    <section className="space-y-4">
      <h1 className="font-heading text-xl font-bold tracking-tight text-foreground">
        Manajemen Dokumen Legalitas Travel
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
        {kpis.map((kpi) => {
          const Icon = kpi.Icon;
          return (
            <Card key={kpi.label} className="rounded-xl border-border shadow-none">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11.5px] font-medium text-muted-foreground leading-tight">
                    {kpi.label}
                  </span>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1 rounded border px-1.5 py-0.5 text-[9.5px] font-semibold",
                      kpi.tagClass,
                    )}
                  >
                    <Icon className="size-2.5" />
                    {kpi.tag}
                  </span>
                </div>
                <strong
                  className={cn(
                    "mt-2.5 block font-heading text-2xl font-bold",
                    kpi.valueClass,
                  )}
                >
                  {kpi.value}
                </strong>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari travel atau nomor SK/dokumen..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-9 rounded-lg bg-card pl-9 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={docType} onValueChange={setDocType}>
            <SelectTrigger className="h-9 w-[170px] rounded-lg bg-card text-xs">
              <SelectValue placeholder="Semua Jenis Dokumen" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Semua Jenis">Semua Jenis Dokumen</SelectItem>
              {docTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filterStatus} onValueChange={onStatusChange}>
            <SelectTrigger className="h-9 w-[145px] rounded-lg bg-card text-xs">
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
              <TableHead className="px-4">Agensi Travel</TableHead>
              <TableHead>Jenis Dokumen</TableHead>
              <TableHead>Nomor Dokumen</TableHead>
              <TableHead>Berkas</TableHead>
              <TableHead>Masa Berlaku</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-16 text-center">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.map((row) => (
              <TableRow key={row.id} className="hover:bg-muted/40">
                <TableCell className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="grid size-8 shrink-0 place-items-center rounded-full border border-border bg-secondary text-[10px] font-bold text-primary">
                      {getInitials(row.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-[11.5px] font-semibold text-foreground">
                        {row.name}
                      </div>
                      <div className="truncate text-[10px] text-muted-foreground">
                        {slugify(row.name)}.umrohq.com
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="rounded-md px-2 py-0.5 text-[10px]">
                    {row.category !== "—" ? row.category : "Dokumen"}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono text-[11px] font-semibold text-foreground">
                  {row.detail !== "—" ? row.detail : row.code}
                </TableCell>
                <TableCell className="text-[11px] text-muted-foreground">
                  —
                </TableCell>
                <TableCell className="text-[11px] text-muted-foreground">
                  Seumur Hidup
                </TableCell>
                <TableCell>
                  <span className={cn("text-[11px] font-semibold", docStatusColor(row.status))}>
                    {row.status}
                  </span>
                </TableCell>
                <TableCell className="text-center">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label={`Tinjau ${row.name}`}
                    onClick={() => onViewDetail(row)}
                    className="rounded-md text-muted-foreground hover:border-primary hover:text-primary"
                  >
                    <ArrowUpRight className="size-3.5" />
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
                  {loading ? "Memuat data..." : "Tidak ada data dokumen."}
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
