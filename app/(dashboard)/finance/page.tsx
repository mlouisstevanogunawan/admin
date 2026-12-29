"use client";

import { FinanceDashboardView } from "@/components/dashboard/finance-dashboard-view";
import { useAdmin } from "@/components/providers/admin-provider";

export default function FinancePage() {
  const {
    bookings,
    payments,
    bankAccounts,
    cashbackTotal,
    realtimeStatus,
    error,
    dateRange,
    setDateRange,
    openCreateDialog,
  } = useAdmin();

  return (
    <FinanceDashboardView
      bookings={bookings}
      payments={payments}
      bankAccounts={bankAccounts}
      cashbackTotal={cashbackTotal}
      realtimeStatus={realtimeStatus}
      error={error}
      dateRange={dateRange}
      onDateRangeChange={setDateRange}
      onAddBankAccount={() => openCreateDialog("Rekening")}
    />
  );
}
