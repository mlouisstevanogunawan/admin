"use client";

import { useMemo } from "react";
import { Plus } from "lucide-react";
import { DonutChart } from "@/components/charts/donut-chart";
import { GroupedBarChart } from "@/components/charts/grouped-bar-chart";
import { SmoothAreaChart } from "@/components/charts/smooth-area-chart";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { KpiCard } from "@/components/shared/kpi-card";
import { RealtimeIndicator } from "@/components/shared/realtime-indicator";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  buildTimeBuckets,
  computePercentDelta,
  filterRowsByDateRange,
  filterRowsByPreviousPeriod,
  formatRangeSubtitle,
  rowInBucket,
} from "@/lib/analytics";
import { formatCompactMoney, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  DateRange,
  DonutSlice,
  GroupedBarDatum,
  LineDatum,
  RealtimeStatus,
  Row,
} from "@/types/admin";

type FinanceDashboardViewProps = {
  bookings: Row[];
  payments: Row[];
  bankAccounts: Row[];
  cashbackTotal: number;
  realtimeStatus: RealtimeStatus;
  error: string;
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange) => void;
  onAddBankAccount: () => void;
};

const PLATFORM_LEGEND = [
  { key: "gross", label: "Pendapatan Kotor (Pesanan)", color: "#10b981" },
  { key: "net", label: "Pembayaran Masuk", color: "#2563eb" },
];

const CARD_GRADIENTS = [
  "from-amber-500 via-orange-500 to-amber-600",
  "from-blue-600 via-blue-500 to-indigo-600",
  "from-emerald-600 via-teal-500 to-emerald-700",
  "from-slate-800 via-slate-700 to-zinc-900",
];

function isSettled(status: string) {
  return /lunas|berhasil|selesai|terbayar|paid|aktif/i.test(status);
}

export function FinanceDashboardView({
  bookings,
  payments,
  bankAccounts,
  cashbackTotal,
  realtimeStatus,
  error,
  dateRange,
  onDateRangeChange,
  onAddBankAccount,
}: FinanceDashboardViewProps) {
  const filteredBookings = useMemo(
    () => filterRowsByDateRange(bookings, dateRange),
    [bookings, dateRange],
  );
  const previousBookings = useMemo(
    () => filterRowsByPreviousPeriod(bookings, dateRange),
    [bookings, dateRange],
  );
  const filteredPayments = useMemo(
    () => filterRowsByDateRange(payments, dateRange),
    [payments, dateRange],
  );
  const previousPayments = useMemo(
    () => filterRowsByPreviousPeriod(payments, dateRange),
    [payments, dateRange],
  );

  const grossRevenue = filteredBookings.reduce((sum, item) => sum + item.amount, 0);
  const prevGross = previousBookings.reduce((sum, item) => sum + item.amount, 0);

  const paymentVolume = filteredPayments.reduce((sum, item) => sum + item.amount, 0);
  const prevVolume = previousPayments.reduce((sum, item) => sum + item.amount, 0);

  const settledPayments = filteredPayments
    .filter((item) => isSettled(item.status))
    .reduce((sum, item) => sum + item.amount, 0);
  const prevSettled = previousPayments
    .filter((item) => isSettled(item.status))
    .reduce((sum, item) => sum + item.amount, 0);

  const buckets = useMemo(
    () =>
      buildTimeBuckets(
        dateRange,
        filteredPayments.length ? filteredPayments : filteredBookings,
        5,
      ),
    [dateRange, filteredPayments, filteredBookings],
  );

  const platformData: GroupedBarDatum[] = useMemo(
    () =>
      buckets.map((bucket) => {
        const bSum = filteredBookings
          .filter((row) => rowInBucket(row, bucket))
          .reduce((sum, row) => sum + row.amount, 0);
        const pSum = filteredPayments
          .filter((row) => rowInBucket(row, bucket))
          .reduce((sum, row) => sum + row.amount, 0);
        return {
          label: bucket.label,
          values: [
            {
              key: "gross",
              label: "Pesanan",
              value: bSum,
              color: "#10b981",
            },
            {
              key: "net",
              label: "Pembayaran",
              value: pSum,
              color: "#2563eb",
            },
          ],
        };
      }),
    [buckets, filteredBookings, filteredPayments],
  );

  const volumeTrendData: LineDatum[] = useMemo(
    () =>
      buckets.map((bucket) => {
        const items = filteredPayments.filter((row) => rowInBucket(row, bucket));
        return {
          label: bucket.label,
          value: items.reduce((sum, row) => sum + row.amount, 0),
          tooltipTitle: bucket.label,
          tooltipSub: `${items.length} transaksi`,
        };
      }),
    [buckets, filteredPayments],
  );

  const methodSlices: DonutSlice[] = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of filteredPayments) {
      const key = item.status || "Lainnya";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const palette = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"];
    return Array.from(counts.entries()).map(([label, value], index) => ({
      label,
      value,
      color: palette[index % palette.length],
    }));
  }, [filteredPayments]);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-xl font-bold tracking-tight">
            Overview Keuangan
          </h1>
          <RealtimeIndicator status={realtimeStatus} />
        </div>
        <DateRangePicker value={dateRange} onChange={onDateRangeChange} />
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
        >
          Gagal memuat data Supabase: {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <KpiCard
          label="Pendapatan Kotor"
          value={formatCompactMoney(grossRevenue)}
          badge={computePercentDelta(grossRevenue, prevGross)}
        />
        <KpiCard
          label="Pembayaran Selesai"
          value={formatCompactMoney(settledPayments)}
          badge={computePercentDelta(settledPayments, prevSettled)}
        />
        <KpiCard
          label="Alokasi Cashback"
          value={formatCompactMoney(cashbackTotal)}
        />
        <KpiCard
          label="Volume Pembayaran"
          value={formatCompactMoney(paymentVolume)}
          badge={computePercentDelta(paymentVolume, prevVolume)}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-xl border-border shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-[13px]">Pendapatan Platform</CardTitle>
            <CardDescription className="text-[11px]">
              Pesanan: {formatMoney(grossRevenue)} · Masuk: {formatMoney(paymentVolume)}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <GroupedBarChart
              data={platformData}
              legend={PLATFORM_LEGEND}
              formatValue={formatCompactMoney}
            />
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-[13px]">Status Pembayaran</CardTitle>
            <CardDescription className="text-[11px]">
              Total: {formatMoney(paymentVolume)} ({filteredPayments.length} transaksi)
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center pt-2">
            <DonutChart slices={methodSlices} size={146} />
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-[13px]">Volume Pembayaran</CardTitle>
            <CardDescription className="text-[11px]">
              {formatRangeSubtitle(dateRange)} · Total: {formatMoney(paymentVolume)}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <SmoothAreaChart
              data={volumeTrendData}
              color="#2563eb"
              showArea
              formatValue={formatMoney}
            />
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border shadow-none">
          <CardHeader className="flex-row items-start justify-between gap-2 pb-2">
            <div>
              <CardTitle className="text-[13px]">Bankku</CardTitle>
              <CardDescription className="text-[11px]">
                Rekening Platform
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onAddBankAccount}
              className="h-7 gap-1 rounded-md px-2.5 text-[11px]"
            >
              <Plus className="size-3.5" />
              Tambah
            </Button>
          </CardHeader>
          <CardContent className="pt-2">
            {bankAccounts.length > 0 ? (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {bankAccounts.map((account, index) => (
                  <div
                    key={account.id}
                    className={cn(
                      "flex h-36 w-64 shrink-0 flex-col justify-between rounded-xl bg-gradient-to-br p-4 text-white shadow-sm",
                      CARD_GRADIENTS[index % CARD_GRADIENTS.length],
                    )}
                  >
                    <div className="flex items-start justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide opacity-90">
                        {account.status}
                      </span>
                      <strong className="font-heading text-sm font-bold tracking-tight">
                        {account.name}
                      </strong>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10.5px] opacity-85">
                        {account.category !== "—" ? account.category : "Rekening"}
                      </p>
                      <p className="font-mono text-sm font-semibold tracking-wider">
                        {account.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex h-36 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 p-4 text-center">
                <p className="text-xs text-muted-foreground">
                  Belum ada rekening platform tersimpan di Supabase.
                </p>
                <Button variant="outline" size="sm" onClick={onAddBankAccount}>
                  <Plus className="size-3.5" />
                  Tambah Rekening
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
