"use client";

import { useState } from "react";
import { DomainsView } from "@/components/partnership/domains-view";
import { useAdmin } from "@/components/providers/admin-provider";

export default function DomainsPage() {
  const { getSectionRows, loading, error, openDetailSheet } = useAdmin();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua Status");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  return (
    <DomainsView
      rows={getSectionRows("Kelola Custom Domain")}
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
    />
  );
}
