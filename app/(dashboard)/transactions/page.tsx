"use client";

import { useState } from "react";
import { DataListView } from "@/components/data-table/data-list-view";
import { useAdmin } from "@/components/providers/admin-provider";

export default function TransactionsPage() {
  const {
    getSectionRows,
    loading,
    error,
    realtimeError,
    realtimeStatus,
    openCreateDialog,
    openDetailSheet,
    notify,
  } = useAdmin();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua Status");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  return (
    <DataListView
      section="Transaksi"
      rows={getSectionRows("Transaksi")}
      loading={loading}
      error={error}
      realtimeError={realtimeError}
      realtimeStatus={realtimeStatus}
      search={search}
      filterStatus={filterStatus}
      page={page}
      pageSize={pageSize}
      onSearchChange={(v) => {
        setSearch(v);
        setPage(1);
      }}
      onStatusChange={(v) => {
        setFilterStatus(v);
        setPage(1);
      }}
      onPageChange={setPage}
      onPageSizeChange={(s) => {
        setPageSize(s);
        setPage(1);
      }}
      onAddNew={() => openCreateDialog("Transaksi")}
      onViewDetail={openDetailSheet}
      onNotify={notify}
    />
  );
}
