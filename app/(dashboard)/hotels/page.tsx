"use client";

import { useState } from "react";
import { HotelsView } from "@/components/master-data/hotels-view";
import { useAdmin } from "@/components/providers/admin-provider";

export default function HotelsPage() {
  const {
    getSectionRows,
    loading,
    error,
    openCreateDialog,
    openDetailSheet,
    openEditDialog,
    deleteRecordByRow,
  } = useAdmin();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua Status");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  return (
    <HotelsView
      rows={getSectionRows("Hotel")}
      loading={loading}
      error={error}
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
      onAddHotel={() => openCreateDialog("Hotel")}
      onViewDetail={openDetailSheet}
      onEdit={openEditDialog}
      onDelete={(row) => void deleteRecordByRow(row)}
    />
  );
}
