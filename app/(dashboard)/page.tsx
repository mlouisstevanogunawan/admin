"use client";

import { DashboardView } from "@/components/dashboard/dashboard-view";
import { useAdmin } from "@/components/providers/admin-provider";

export default function DashboardPage() {
  const {
    bookings,
    packagesCount,
    travelsCount,
    loading,
    error,
    realtimeError,
    realtimeStatus,
    dateRange,
    setDateRange,
    navigateToSection,
    openDetailSheet,
    notify,
  } = useAdmin();

  return (
    <DashboardView
      title="Dashboard"
      bookings={bookings}
      packagesCount={packagesCount}
      travelsCount={travelsCount}
      loading={loading}
      error={error}
      realtimeError={realtimeError}
      realtimeStatus={realtimeStatus}
      dateRange={dateRange}
      onDateRangeChange={setDateRange}
      onSelectSection={navigateToSection}
      onViewDetail={openDetailSheet}
      onNotify={notify}
    />
  );
}
