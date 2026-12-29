"use client";

import { useMemo } from "react";
import { ArrowUpRight } from "lucide-react";
import { DonutChart } from "@/components/charts/donut-chart";
import { SmoothAreaChart } from "@/components/charts/smooth-area-chart";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { KpiCard } from "@/components/shared/kpi-card";
import { RealtimeIndicator } from "@/components/shared/realtime-indicator";
import { Badge } from "@/components/ui/badge";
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
import { formatMoney, getInitials } from "@/lib/format";
import type {
  DateRange,
  DonutSlice,
  LineDatum,
  RealtimeStatus,
  Row,
} from "@/types/admin";

type OrdersDashboardViewProps = {
  bookings: Row[];
  realtimeStatus: RealtimeStatus;
  error: string;
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange) => void;
  onSelectSection: (section: string) => void;
};

function isCancelled(row: Row) {
  return /batal|tolak|gagal|cancel/i.test(row.status);
}

function isPaid(row: Row) {
  return /lunas|terbayar|paid/i.test(row.category) && !/belum/i.test(row.category);
}

export function OrdersDashboardView({
  bookings,
  realtimeStatus,
  error,
  dateRange,
  onDateRangeChange,
  onSelectSection,
}: OrdersDashboardViewProps) {
  const filtered = useMemo(
    () => filterRowsByDateRange(bookings, dateRange),
    [bookings, dateRange],
  );
  const previous = useMemo(
    () => filterRowsByPreviousPeriod(bookings, dateRange),
    [bookings, dateRange],
  );

  const paidCount = filtered.filter(isPaid).length;
  const cancelledCount = filtered.filter(isCancelled).length;
  const pendingPaymentCount = Math.max(0, filtered.length - paidCount - cancelledCount);

  const prevPaid = previous.filter(isPaid).length;
  const prevCancelled = previous.filter(isCancelled).length;
  const prevPending = Math.max(0, previous.length - prevPaid - prevCancelled);

  const buckets = useMemo(
    () => buildTimeBuckets(dateRange, filtered, 5),
    [dateRange, filtered],
  );

  const trendData: LineDatum[] = useMemo(
    () =>
      buckets.map((bucket) => {
        const items = filtered.filter((row) => rowInBucket(row, bucket));
        return {
          label: bucket.label,
          value: items.length,
          tooltipTitle: bucket.label,
          tooltipSub: `${formatMoney(items.reduce((sum, item) => sum + item.amount, 0))}`,
        };
      }),
    [buckets, filtered],
  );

  const statusSlices: DonutSlice[] = useMemo(() => {
    let confirmed = 0;
    let waiting = 0;
    let cancelled = 0;
    for (const row of filtered) {
      if (isCancelled(row)) cancelled += 1;
      else if (/konfirmasi|selesai/i.test(row.status)) confirmed += 1;
      else waiting += 1;
    }
    return [
      { label: "Menunggu", value: waiting, color: "#f59e0b" },
      { label: "Dikonfirmasi", value: confirmed, color: "#3b82f6" },
      { label: "Dibatalkan", value: cancelled, color: "#ef4444" },
    ];
  }, [filtered]);

  const topTravels = useMemo(() => {
    const map = new Map<string, { name: string; revenue: number; count: number }>();
    for (const row of filtered) {
      const name = row.travel && row.travel !== "—" ? row.travel : "Lainnya";
      const existing = map.get(name) ?? { name, revenue: 0, count: 0 };
      existing.revenue += row.amount;
      existing.count += 1;
      map.set(name, existing);
    }
    return Array.from(map.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [filtered]);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-xl font-bold tracking-tight">
            Dashboard Pesanan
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
          label="Pesanan"
          value={String(filtered.length)}
          badge={computePercentDelta(filtered.length, previous.length)}
        />
        <KpiCard
          label="Masa Pembayaran"
          value={String(pendingPaymentCount)}
          badge={computePercentDelta(pendingPaymentCount, prevPending)}
        />
        <KpiCard
          label="Lunas"
          value={String(paidCount)}
          badge={computePercentDelta(paidCount, prevPaid)}
        />
        <KpiCard
          label="Dibatalkan"
          value={String(cancelledCount)}
          badge={computePercentDelta(cancelledCount, prevCancelled)}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.65fr_1fr]">
        <Card className="rounded-xl border-border shadow-none">
          <CardHeader className="flex-row items-start justify-between gap-2">
            <div>
              <CardTitle className="text-[13px]">Tren Pesanan</CardTitle>
              <CardDescription className="text-[11px]">
                {formatRangeSubtitle(dateRange)}
              </CardDescription>
            </div>
            <Badge variant="default" className="rounded-md px-2 py-0.5 text-[10px]">
              {filtered.length} Pesanan
            </Badge>
          </CardHeader>
          <CardContent className="pt-4">
            <SmoothAreaChart
              data={trendData}
              color="#10b981"
              showArea
              height={320}
              formatValue={(value) => `${value} pesanan`}
            />
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card className="rounded-xl border-border shadow-none">
            <CardHeader className="pb-2">
              <CardTitle className="text-[13px]">
                Distribusi Status Pesanan
              </CardTitle>
              <CardDescription className="text-[11px]">
                {formatRangeSubtitle(dateRange)}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-2">
              <DonutChart slices={statusSlices} size={142} />
            </CardContent>
          </Card>

          <Card className="rounded-xl border-border shadow-none">
            <CardHeader className="flex-row items-start justify-between gap-2 pb-2">
              <div>
                <CardTitle className="text-[13px]">Top 5 Travel</CardTitle>
                <CardDescription className="text-[11px]">
                  {formatRangeSubtitle(dateRange)}
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onSelectSection("Mitra Travel")}
                className="h-7 gap-1 px-2 text-[11px] text-muted-foreground hover:text-primary"
              >
                Semua Travel
                <ArrowUpRight className="size-3" />
              </Button>
            </CardHeader>
            <CardContent className="divide-y divide-border/70 pt-0">
              {topTravels.map((travel, index) => (
                <div
                  key={travel.name}
                  className="flex items-center gap-2.5 py-2.5 first:pt-1 last:pb-0"
                >
                  <span className="w-3 text-[11px] font-medium text-muted-foreground">
                    {index + 1}
                  </span>
                  <div className="grid size-7 shrink-0 place-items-center rounded-full border border-border bg-secondary text-[10px] font-bold text-primary">
                    {getInitials(travel.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] font-semibold text-foreground">
                      {travel.name}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {formatMoney(travel.revenue)}
                    </p>
                  </div>
                  <Badge variant="secondary" className="rounded-md px-2 py-0.5 text-[10px]">
                    {travel.count} pesanan
                  </Badge>
                </div>
              ))}
              {topTravels.length === 0 && (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  Belum ada data travel pada rentang ini.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
