"use client";

import type { DonutSlice } from "@/types/admin";

type DonutChartProps = {
  slices: DonutSlice[];
  size?: number;
};

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number,
) {
  const clampedEnd = endAngle - startAngle >= 360 ? startAngle + 359.99 : endAngle;
  const start = polarToCartesian(cx, cy, r, clampedEnd);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = clampedEnd - startAngle <= 180 ? "0" : "1";
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`;
}

export function DonutChart({ slices, size = 148 }: DonutChartProps) {
  const nonZero = slices.filter((slice) => slice.value > 0);
  const total = nonZero.reduce((sum, slice) => sum + slice.value, 0);

  const cx = 80;
  const cy = 80;
  const radius = 52;
  const strokeWidth = 28;

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-4">
        <div
          className="grid place-items-center rounded-full border-[18px] border-secondary text-xs text-muted-foreground"
          style={{ width: size, height: size }}
        >
          0%
        </div>
        <p className="text-[11px] text-muted-foreground">Belum ada data</p>
      </div>
    );
  }

  let runningAngle = 0;
  const segments = nonZero.map((slice) => {
    const angle = (slice.value / total) * 360;
    const startAngle = runningAngle;
    const endAngle = runningAngle + angle;
    runningAngle = endAngle;
    const midAngle = startAngle + angle / 2;
    const labelPos = polarToCartesian(cx, cy, radius, midAngle);
    const percent = Math.round((slice.value / total) * 100);
    return { ...slice, startAngle, endAngle, labelPos, percent };
  });

  return (
    <div className="flex flex-col items-center gap-4">
      <svg
        width={size}
        height={size}
        viewBox="0 0 160 160"
        className="overflow-visible"
      >
        {segments.map((segment) => (
          <g key={segment.label}>
            <path
              d={describeArc(cx, cy, radius, segment.startAngle, segment.endAngle)}
              fill="none"
              stroke={segment.color}
              strokeWidth={strokeWidth}
              strokeLinecap="butt"
            >
              <title>
                {segment.label}: {segment.value} ({segment.percent}%)
              </title>
            </path>
            {segment.percent >= 8 && (
              <text
                x={segment.labelPos.x}
                y={segment.labelPos.y}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-white text-[9.5px] font-bold pointer-events-none"
              >
                {segment.percent}%
              </text>
            )}
          </g>
        ))}
      </svg>

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-muted-foreground">
        {segments.map((segment) => (
          <span key={segment.label} className="inline-flex items-center gap-1.5">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: segment.color }}
            />
            {segment.label}
          </span>
        ))}
      </div>
    </div>
  );
}
