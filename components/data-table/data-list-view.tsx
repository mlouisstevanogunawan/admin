"use client";

import { useMemo } from "react";
import { Plus } from "lucide-react";
import { BookingsTable } from "@/components/dashboard/bookings-table";
import { DataTable } from "@/components/data-table/data-table";
import { DataToolbar } from "@/components/data-table/data-toolbar";
import { PaginationBar } from "@/components/data-table/pagination-bar";
import { RealtimeIndicator } from "@/components/shared/realtime-indicator";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getColumnsForSection } from "@/config/navigation";
import { exportRowsToCsv } from "@/lib/csv";
import type { RealtimeStatus, Row } from "@/types/admin";

type DataListViewProps = {
  section: string;
  rows: Row[];
  loading: boolean;
  error: string;
  realtimeError: string;
  realtimeStatus: RealtimeStatus;
  search: string;
  filterStatus: string;
  page: number;
  pageSize: number;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onAddNew: () => void;
  onViewDetail: (row: Row) => void;
  onNotify: (message: string) => void;
};

export function DataListView({
  section,
  rows,
  loading,
  error,
  realtimeError,
  realtimeStatus,
  search,
  filterStatus,
  page,
  pageSize,
  onSearchChange,
  onStatusChange,
  onPageChange,
  onPageSizeChange,
  onAddNew,
  onViewDetail,
  onNotify,
}: DataListViewProps) {
  const columns = getColumnsForSection(section);
  const isBookingsList = section === "Daftar Pesanan";

  const statuses = useMemo(
    () => Array.from(new Set(rows.map((row) => row.status))),
    [rows],
  );

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter(
      (row) =>
        (filterStatus === "Semua Status" || row.status === filterStatus) &&
        (!query ||
          Object.entries(row).some(
            ([key, value]) =>
              key !== "packageDetails" &&
              String(value ?? "").toLowerCase().includes(query),
          )),
    );
  }, [rows, filterStatus, search]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const pagedRows = filteredRows.slice((page - 1) * pageSize, page * pageSize);

  function handleExportCsv() {
    const exported = exportRowsToCsv(filteredRows, columns, section);
    if (!exported) onNotify("Belum ada data untuk diekspor.");
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-xl font-bold tracking-tight">
            {isBookingsList ? "Pesanan" : section}
          </h1>
          <RealtimeIndicator status={realtimeStatus} />
          {loading && (
            <span className="text-[11px] text-muted-foreground">
              Menyinkronkan...
            </span>
          )}
        </div>

        <Button size="sm" onClick={onAddNew} className="h-8 gap-1.5 rounded-lg">
          <Plus className="size-3.5" />
          Tambah {isBookingsList ? "Pesanan" : section}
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
      {realtimeError && (
        <div
          role="status"
          className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-600 dark:text-amber-400"
        >
          {realtimeError}
        </div>
      )}

      <DataToolbar
        section={section}
        search={search}
        filterStatus={filterStatus}
        statuses={statuses}
        onSearchChange={onSearchChange}
        onStatusChange={onStatusChange}
        onExportCsv={handleExportCsv}
      />

      {isBookingsList ? (
        <Card className="overflow-hidden rounded-xl border-border shadow-none">
          <BookingsTable
            rows={pagedRows}
            loading={loading}
            onViewDetail={onViewDetail}
            emptyText={
              search.trim()
                ? "Tidak ada pesanan yang cocok."
                : "Belum ada pesanan di Supabase."
            }
          />
        </Card>
      ) : (
        <DataTable
          columns={columns}
          rows={pagedRows}
          loading={loading}
          hasSearch={Boolean(search.trim())}
          onViewDetail={onViewDetail}
        />
      )}

      <PaginationBar
        page={page}
        pageSize={pageSize}
        totalPages={totalPages}
        totalItems={filteredRows.length}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </section>
  );
}
