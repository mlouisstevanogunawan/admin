"use client";

import { useState } from "react";
import { DepositView } from "@/components/finance/deposit-view";
import { useAdmin } from "@/components/providers/admin-provider";

export default function DepositsPage() {
  const {
    getSectionRows,
    bookings,
    loading,
    error,
    openDetailSheet,
    openEditDialog,
    deleteRecordByRow,
    notify,
  } = useAdmin();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua Status");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Komisi ditahan (hold_balance) untuk booking terkonfirmasi (default Rp 2.000.000/pax)
  const holdBalanceTotal =
    bookings.filter((row) => /konfirmasi|confirmed/i.test(row.status)).length *
    2_000_000;

  return (
    <DepositView
      rows={getSectionRows("Saldo Travel")}
      holdBalanceTotal={holdBalanceTotal}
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
      onEdit={openEditDialog}
      onDelete={(row) => void deleteRecordByRow(row)}
      onNotify={notify}
    />
  );
}
