"use client";

import { useState } from "react";
import { ActivityLogsView } from "@/components/admin/activity-logs-view";
import { useAdmin } from "@/components/providers/admin-provider";

export default function ActivityLogsPage() {
  const { getSectionRows, loading, error, openDetailSheet, notify } =
    useAdmin();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua Status");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  return (
    <ActivityLogsView
      rows={getSectionRows("Log Aktivitas")}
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
