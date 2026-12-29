"use client";

import { useMemo, useState } from "react";
import { Eye, MoreVertical, Pencil, Plus, Search, Trash2 } from "lucide-react";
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

type UsersViewProps = {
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
  onAddUser: () => void;
  onViewDetail: (row: Row) => void;
  onEdit: (row: Row) => void;
  onDelete: (row: Row) => void;
};

function roleBadgeClass(role: string) {
  const lower = role.toLowerCase();
  if (lower === "admin" || lower.includes("platform")) {
    return "border-rose-500/25 bg-rose-500/10 text-rose-500";
  }
  if (lower.includes("agent") || lower.includes("agen")) {
    return "border-blue-500/25 bg-blue-500/10 text-blue-600";
  }
  if (lower.includes("operasional") || lower.includes("operational")) {
    return "border-emerald-500/25 bg-emerald-500/10 text-emerald-600";
  }
  return "border-amber-500/25 bg-amber-500/10 text-amber-600";
}

export function UsersView({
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
  onAddUser,
  onViewDetail,
  onEdit,
  onDelete,
}: UsersViewProps) {
  const [filterRole, setFilterRole] = useState("Semua");

  const roles = useMemo(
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
        (filterRole === "Semua" || row.category === filterRole) &&
        (!query ||
          row.name.toLowerCase().includes(query) ||
          row.detail.toLowerCase().includes(query) ||
          row.travel.toLowerCase().includes(query)),
    );
  }, [rows, filterStatus, filterRole, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-xl font-bold tracking-tight text-foreground">
          Pengguna
        </h1>
        <Button
          size="sm"
          onClick={onAddUser}
          className="h-8 gap-1.5 rounded-lg bg-[#107c61] px-3 text-xs font-medium text-white hover:bg-[#0d6952] border-0"
        >
          <Plus className="size-3.5" />
          Tambah Pengguna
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
            placeholder="Cari nama atau email..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-9 rounded-lg bg-card pl-9 text-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          <Select value={filterRole} onValueChange={setFilterRole}>
            <SelectTrigger className="h-9 w-[135px] rounded-lg bg-card text-xs">
              <SelectValue placeholder="Semua" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Semua">Semua</SelectItem>
              {roles.map((role) => (
                <SelectItem key={role} value={role}>
                  {role}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filterStatus} onValueChange={onStatusChange}>
            <SelectTrigger className="h-9 w-[135px] rounded-lg bg-card text-xs">
              <SelectValue placeholder="Semua" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Semua Status">Semua</SelectItem>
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
              <TableHead className="px-4">Pengguna</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Travel</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Tgl. Daftar</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-16 text-right pr-4">
                <span className="sr-only">Aksi</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.map((row) => {
              const role = row.category !== "—" ? row.category : "User";
              return (
                <TableRow key={row.id} className="hover:bg-muted/40">
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-[10px] font-bold text-foreground">
                        {getInitials(row.name)}
                      </div>
                      <span className="text-[11.5px] font-semibold text-foreground">
                        {row.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-[11px] text-muted-foreground">
                    {row.detail}
                  </TableCell>
                  <TableCell className="text-[11.5px] font-medium text-foreground">
                    {row.travel !== "—" ? row.travel : "—"}
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={cn(
                        "rounded-md border px-2 py-0.5 text-[10px]",
                        roleBadgeClass(role),
                      )}
                    >
                      {role}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-[11px] text-muted-foreground">
                    {row.date}
                  </TableCell>
                  <TableCell className="text-[11px] text-muted-foreground">
                    {row.status}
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
                  {loading
                    ? "Memuat data..."
                    : "Belum ada pengguna tersimpan."}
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
