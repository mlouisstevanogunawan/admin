"use client";

import { useState } from "react";
import { InvoiceView } from "@/components/finance/invoice-view";
import { useAdmin } from "@/components/providers/admin-provider";

export default function InvoicesPage() {
  const { getSectionRows, loading, error, openCreateDialog, openDetailSheet } =
    useAdmin();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua Status");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  return (
    <InvoiceView
      rows={getSectionRows("Invoice")}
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
      onCreateInvoice={() => openCreateDialog("Invoice")}
      onViewDetail={openDetailSheet}
    />
  );
}
