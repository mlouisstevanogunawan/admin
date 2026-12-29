import { formatShortDate } from "@/lib/format";
import type { BucketRange, DateRange, Row } from "@/types/admin";

export function createPresetDateRange(preset: "7d" | "30d" | "90d" | "all"): DateRange {
  const end = new Date();
  end.setHours(23, 59, 59, 999);

  if (preset === "all") {
    const start = new Date(2020, 0, 1, 0, 0, 0, 0);
    return { start, end, preset };
  }

  const days = preset === "7d" ? 6 : preset === "30d" ? 29 : 89;
  const start = new Date(end);
  start.setDate(end.getDate() - days);
  start.setHours(0, 0, 0, 0);
  return { start, end, preset };
}

export function formatRangeButtonLabel(range: DateRange): string {
  if (range.preset === "all") return "Semua waktu";
  const endYear = String(range.end.getFullYear()).slice(-2);
  return `${formatShortDate(range.start)} - ${formatShortDate(range.end)} ${endYear}`;
}

export function formatRangeSubtitle(range: DateRange): string {
  if (range.preset === "all") return "Semua periode tersimpan";
  const fmt = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return `${fmt.format(range.start)} - ${fmt.format(range.end)}`;
}

export function filterRowsByDateRange(rows: Row[], range: DateRange): Row[] {
  if (range.preset === "all") return rows;
  const startMs = range.start.getTime();
  const endMs = range.end.getTime();
  return rows.filter((row) => {
    if (!row.createdAt) return false;
    const ms = new Date(row.createdAt).getTime();
    return Number.isFinite(ms) && ms >= startMs && ms <= endMs;
  });
}

export function filterRowsByPreviousPeriod(rows: Row[], range: DateRange): Row[] {
  if (range.preset === "all") return [];
  const duration = Math.max(1, range.end.getTime() - range.start.getTime());
  const prevEnd = range.start.getTime() - 1;
  const prevStart = prevEnd - duration;
  return rows.filter((row) => {
    if (!row.createdAt) return false;
    const ms = new Date(row.createdAt).getTime();
    return Number.isFinite(ms) && ms >= prevStart && ms <= prevEnd;
  });
}

export function computePercentDelta(current: number, previous: number): string | null {
  if (previous <= 0 && current <= 0) return null;
  if (previous <= 0) return "+100.0%";
  const pct = ((current - previous) / previous) * 100;
  return `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`;
}

export function buildTimeBuckets(
  range: DateRange,
  rows: Row[],
  count = 5,
): BucketRange[] {
  let startMs = range.start.getTime();
  let endMs = range.end.getTime();

  if (range.preset === "all") {
    const timestamps = rows
      .map((row) => new Date(row.createdAt).getTime())
      .filter((ms) => Number.isFinite(ms));
    if (timestamps.length > 0) {
      startMs = Math.min(...timestamps);
      endMs = Math.max(...timestamps, Date.now());
    } else {
      const fallback = createPresetDateRange("30d");
      startMs = fallback.start.getTime();
      endMs = fallback.end.getTime();
    }
  }

  const totalSpan = Math.max(count * 86_400_000, endMs - startMs);
  const step = totalSpan / count;

  return Array.from({ length: count }, (_, index) => {
    const bucketStart = startMs + index * step;
    const bucketEnd = index === count - 1 ? endMs + 1 : startMs + (index + 1) * step;
    const sDate = new Date(bucketStart);
    const eDate = new Date(bucketEnd - 1);
    const sDay = sDate.getDate();
    const eDay = eDate.getDate();
    const sMonth = new Intl.DateTimeFormat("id-ID", { month: "short" }).format(sDate);
    const eMonth = new Intl.DateTimeFormat("id-ID", { month: "short" }).format(eDate);
    const label =
      sMonth === eMonth
        ? `${sDay}-${eDay} ${sMonth}`
        : `${sDay} ${sMonth} - ${eDay} ${eMonth}`;

    return {
      label,
      start: bucketStart,
      end: bucketEnd,
    };
  });
}

export function rowInBucket(row: Row, bucket: BucketRange): boolean {
  if (!row.createdAt) return false;
  const ms = new Date(row.createdAt).getTime();
  return Number.isFinite(ms) && ms >= bucket.start && ms < bucket.end;
}

export function normalizeChannel(source: string | undefined): "marketplace" | "direct" | "website" {
  const value = (source ?? "").toLowerCase();
  if (value.includes("web")) return "website";
  if (value.includes("lang") || value.includes("direct") || value.includes("dash")) {
    return "direct";
  }
  return "marketplace";
}
