"use client";

import { useState } from "react";
import { useAdmin } from "@/components/providers/admin-provider";
import { ComplaintsView } from "@/components/support/complaints-view";

export default function ComplaintsPage() {
  const {
    getSectionRows,
    loading,
    error,
    canWrite,
    toggleHoldDepositByRow,
    openDetailSheet,
    notify,
  } = useAdmin();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua Status");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  return (
    <ComplaintsView
      rows={getSectionRows("Keluhan Pelanggan")}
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
      canToggleHold={canWrite}
      onToggleHoldDeposit={(row, nextHold) =>
        void toggleHoldDepositByRow(row, nextHold)
      }
      onViewDetail={openDetailSheet}
      onNotify={notify}
    />
  );
}
