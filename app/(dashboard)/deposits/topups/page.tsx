"use client";

import { useState } from "react";
import { TopUpVerificationView } from "@/components/finance/topup-verification-view";
import { useAdmin } from "@/components/providers/admin-provider";

export default function DepositsTopUpsPage() {
  const {
    getSectionRows,
    loading,
    error,
    updateStatusByRow,
    openDetailSheet,
  } = useAdmin();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua Status");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  return (
    <TopUpVerificationView
      rows={getSectionRows("Verifikasi Top Up")}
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
      onUpdateStatus={(row, nextStatus, options) =>
        void updateStatusByRow(row, nextStatus, options)
      }
      onViewDetail={openDetailSheet}
    />
  );
}
