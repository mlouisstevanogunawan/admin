"use client";

import { useState } from "react";
import { useAdmin } from "@/components/providers/admin-provider";
import { FaqView } from "@/components/support/faq-view";

export default function FaqsPage() {
  const {
    getSectionRows,
    loading,
    error,
    openCreateDialog,
    updateStatusByRow,
    openDetailSheet,
    openEditDialog,
    deleteRecordByRow,
  } = useAdmin();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua Status");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  return (
    <FaqView
      rows={getSectionRows("FAQ")}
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
      onAddFaq={() => openCreateDialog("FAQ")}
      onTogglePublished={(row, published) =>
        void updateStatusByRow(row, published ? "Dipublikasikan" : "Draft")
      }
      onViewDetail={openDetailSheet}
      onEdit={openEditDialog}
      onDelete={(row) => void deleteRecordByRow(row)}
    />
  );
}
