"use client";

import { useState } from "react";
import { UsersView } from "@/components/admin/users-view";
import { useAdmin } from "@/components/providers/admin-provider";

export default function UsersPage() {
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
    <UsersView
      rows={getSectionRows("Pengguna")}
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
      onAddUser={() => openCreateDialog("Pengguna")}
      onViewDetail={openDetailSheet}
      onEdit={openEditDialog}
      onDelete={(row) => void deleteRecordByRow(row)}
    />
  );
}
