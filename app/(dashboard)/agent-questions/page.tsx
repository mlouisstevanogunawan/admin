"use client";

import { useState } from "react";
import { AgentQuestionsView } from "@/components/master-data/agent-questions-view";
import { useAdmin } from "@/components/providers/admin-provider";

export default function AgentQuestionsPage() {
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
    <AgentQuestionsView
      rows={getSectionRows("Pertanyaan Agen")}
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
      onAddTemplate={() => openCreateDialog("Pertanyaan Agen")}
      onViewDetail={openDetailSheet}
      onEdit={openEditDialog}
      onDelete={(row) => void deleteRecordByRow(row)}
    />
  );
}
