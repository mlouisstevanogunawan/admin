"use client";

import { OrdersDashboardView } from "@/components/dashboard/orders-dashboard-view";
import { useAdmin } from "@/components/providers/admin-provider";

export default function OrdersDashboardPage() {
  const {
    bookings,
    realtimeStatus,
    error,
    dateRange,
    setDateRange,
    navigateToSection,
  } = useAdmin();

  return (
    <OrdersDashboardView
      bookings={bookings}
      realtimeStatus={realtimeStatus}
      error={error}
      dateRange={dateRange}
      onDateRangeChange={setDateRange}
      onSelectSection={navigateToSection}
    />
  );
}
