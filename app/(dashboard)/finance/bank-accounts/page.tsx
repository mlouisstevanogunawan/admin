"use client";

import { useState } from "react";
import { RekeningView } from "@/components/finance/rekening-view";
import { useAdmin } from "@/components/providers/admin-provider";

export default function BankAccountsPage() {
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
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  return (
    <RekeningView
      rows={getSectionRows("Rekening")}
      loading={loading}
      error={error}
      search={search}
      page={page}
      pageSize={pageSize}
      onSearchChange={(v) => {
        setSearch(v);
        setPage(1);
      }}
      onPageChange={setPage}
      onPageSizeChange={(s) => {
        setPageSize(s);
        setPage(1);
      }}
      onAddBank={() => openCreateDialog("Rekening")}
      onViewDetail={openDetailSheet}
      onEdit={openEditDialog}
      onDelete={(row) => void deleteRecordByRow(row)}
    />
  );
}
