"use client";

import { useMemo } from "react";
import { ArrowDownToLine, ArrowUpRight } from "lucide-react";
import { GroupedBarChart } from "@/components/charts/grouped-bar-chart";
import { SmoothAreaChart } from "@/components/charts/smooth-area-chart";
import { BookingsTable } from "@/components/dashboard/bookings-table";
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
  normalizeChannel,
  rowInBucket,
} from "@/lib/analytics";
import { formatCompactMoney, formatMoney } from "@/lib/format";
import type {
  DateRange,
  GroupedBarDatum,
  LineDatum,
  RealtimeStatus,
  Row,
} from "@/types/admin";

type DashboardViewProps = {
  title: string;
  bookings: Row[];
  packagesCount: number;
  travelsCount: number;
  loading: boolean;
  error: string;
  realtimeError: string;
  realtimeStatus: RealtimeStatus;
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange) => void;
  onSelectSection: (section: string) => void;
  onViewDetail: (row: Row) => void;
  onNotify: (message: string) => void;
};

const CHANNEL_LEGEND = [
  { key: "marketplace", label: "Marketplace", color: "#0f766e" },
  { key: "direct", label: "Langsung", color: "#2563eb" },
  { key: "website", label: "Website Travel", color: "#92400e" },
];

export function DashboardView({
  title,
  bookings,
  packagesCount,
  travelsCount,
  loading,
  error,
  realtimeError,
  realtimeStatus,
  dateRange,
  onDateRangeChange,
  onSelectSection,
  onViewDetail,
  onNotify,
}: DashboardViewProps) {
  const filteredBookings = useMemo(
    () => filterRowsByDateRange(bookings, dateRange),
    [bookings, dateRange],
  );
  const previousBookings = useMemo(
    () => filterRowsByPreviousPeriod(bookings, dateRange),
    [bookings, dateRange],
  );

  const revenue = filteredBookings.reduce((sum, item) => sum + item.amount, 0);
  const prevRevenue = previousBookings.reduce((sum, item) => sum + item.amount, 0);
  const revenueDelta = computePercentDelta(revenue, prevRevenue);
  const bookingsDelta =
    dateRange.preset !== "all"
      ? filteredBookings.length - previousBookings.length
      : 0;

  const buckets = useMemo(
    () => buildTimeBuckets(dateRange, filteredBookings, 5),
    [dateRange, filteredBookings],
  );

  const channelData: GroupedBarDatum[] = useMemo(
    () =>
      buckets.map((bucket) => {
        const items = filteredBookings.filter((row) => rowInBucket(row, bucket));
        const counts = { marketplace: 0, direct: 0, website: 0 };
        let totalAmount = 0;
        for (const item of items) {
          counts[normalizeChannel(item.source)] += 1;
          totalAmount += item.amount;
        }
        return {
          label: bucket.label,
          values: [
            {
              key: "marketplace",
              label: "Marketplace",
              value: counts.marketplace,
              color: "#0f766e",
            },
            {
              key: "direct",
              label: "Langsung",
              value: counts.direct,
              color: "#2563eb",
            },
            {
              key: "website",
              label: "Website Travel",
              value: counts.website,
              color: "#92400e",
            },
          ],
          subtitle: `${items.length} pesanan · ${formatCompactMoney(totalAmount)}`,
        };
      }),
    [buckets, filteredBookings],
  );

  const trendData: LineDatum[] = useMemo(
    () =>
      buckets.map((bucket) => {
        const items = filteredBookings.filter((row) => rowInBucket(row, bucket));
        const total = items.reduce((sum, item) => sum + item.amount, 0);
        return {
          label: bucket.label,
          value: total,
          tooltipTitle: bucket.label,
          tooltipSub: `${items.length} pesanan`,
        };
      }),
    [buckets, filteredBookings],
  );

  const recentRows = filteredBookings.slice(0, 8);

  function handleExportTrend() {
    if (!trendData.length) {
      onNotify("Belum ada data tren untuk diekspor.");
      return;
    }
    const lines = [
      "Periode,Pendapatan (Rp)",
      ...trendData.map((point) => `"${point.label}",${point.value}`),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tren-pendapatan.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-xl font-bold tracking-tight text-foreground">
            {title}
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
      {realtimeError && (
        <div
          role="status"
          className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-600 dark:text-amber-400"
        >
          {realtimeError}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <KpiCard
          label="Pendapatan"
          value={formatCompactMoney(revenue)}
          badge={revenueDelta}
          positive={!revenueDelta?.startsWith("-")}
        />
        <KpiCard label="Paket" value={String(packagesCount)} />
        <KpiCard
          label="Pesanan"
          value={String(filteredBookings.length)}
          badge={bookingsDelta !== 0 ? `${bookingsDelta > 0 ? "+" : ""}${bookingsDelta}` : null}
          positive={bookingsDelta >= 0}
        />
        <KpiCard label="Travel" value={String(travelsCount)} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-xl border-border shadow-none">
          <CardHeader className="flex-row items-start justify-between gap-2 pb-2">
            <div>
              <CardTitle className="text-[13px]">Kanal Penjualan</CardTitle>
              <CardDescription className="text-[11px]">
                {formatRangeSubtitle(dateRange)}
              </CardDescription>
            </div>
            <Badge variant="default" className="rounded-md px-2 py-0.5 text-[10px]">
              {filteredBookings.length} Pesanan
            </Badge>
          </CardHeader>
          <CardContent className="pt-2">
            <GroupedBarChart data={channelData} legend={CHANNEL_LEGEND} />
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border shadow-none">
          <CardHeader className="flex-row items-start justify-between gap-2 pb-2">
            <div>
              <CardTitle className="text-[13px]">Tren Pendapatan</CardTitle>
              <CardDescription className="text-[11px]">
                {formatMoney(revenue)}
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportTrend}
              className="h-7 gap-1.5 rounded-md px-2.5 text-[11px]"
            >
              <ArrowDownToLine className="size-3.5" />
              Ekspor
            </Button>
          </CardHeader>
          <CardContent className="pt-4">
            <SmoothAreaChart
              data={trendData}
              color="#34d399"
              showArea={false}
              formatValue={formatMoney}
            />
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden rounded-xl border-border shadow-none">
        <CardHeader className="flex-row items-center justify-between gap-2 border-b border-border/70 py-3.5">
          <CardTitle className="text-[13px]">Pesanan Terbaru</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onSelectSection("Daftar Pesanan")}
            className="h-7 gap-1 px-2 text-[11.5px] font-semibold text-foreground hover:text-primary"
          >
            Selengkapnya
            <ArrowUpRight className="size-3.5" />
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <BookingsTable
            rows={recentRows}
            loading={loading}
            onViewDetail={onViewDetail}
            emptyText="Belum ada pesanan pada rentang tanggal ini."
          />
        </CardContent>
      </Card>
    </section>
  );
}
