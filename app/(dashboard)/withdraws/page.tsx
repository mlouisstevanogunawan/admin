"use client";

import { useState } from "react";
import { CashbackView } from "@/components/finance/cashback-view";
import { useAdmin } from "@/components/providers/admin-provider";

export default function WithdrawsPage() {
  const { getSectionRows, loading, error, openDetailSheet, notify } =
    useAdmin();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua Status");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  return (
    <CashbackView
      rows={getSectionRows("Klaim Cashback")}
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
      onViewDetail={openDetailSheet}
      onNotify={notify}
    />
  );
}
