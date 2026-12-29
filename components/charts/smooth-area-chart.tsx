"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";
import type { LineDatum } from "@/types/admin";

type SmoothAreaChartProps = {
  data: LineDatum[];
  color?: string;
  showArea?: boolean;
  formatValue?: (value: number) => string;
  height?: number;
};

type Point = { x: number; y: number };

function buildSmoothPath(points: Point[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return path;
}

export function SmoothAreaChart({
  data,
  color = "#34d399",
  showArea = true,
  formatValue = (v) => String(v),
  height = 195,
}: SmoothAreaChartProps) {
  const gradientId = useId();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const viewWidth = 600;
  const viewHeight = 200;
  const padX = 18;
  const padTop = 18;
  const padBottom = 16;
  const chartW = viewWidth - padX * 2;
  const chartH = viewHeight - padTop - padBottom;

  const maxValue = Math.max(1, ...data.map((d) => d.value));

  const points: Point[] = data.map((item, index) => {
    const x =
      data.length === 1
        ? viewWidth / 2
        : padX + (index / (data.length - 1)) * chartW;
    const y = padTop + chartH - (item.value / maxValue) * chartH;
    return { x, y };
  });

  const linePath = buildSmoothPath(points);
  const baselineY = padTop + chartH;
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${baselineY} L ${points[0].x} ${baselineY} Z`
      : "";

  const activeDatum = hoveredIndex !== null ? data[hoveredIndex] : null;
  const activePoint = hoveredIndex !== null ? points[hoveredIndex] : null;

  return (
    <div className="relative w-full overflow-x-auto select-none">
      <div className="relative min-w-[280px] w-full" style={{ height }}>
        <svg
          viewBox={`0 0 ${viewWidth} ${viewHeight}`}
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.28" />
              <stop offset="100%" stopColor={color} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((step) => {
            const y = padTop + chartH * step;
            return (
              <line
                key={step}
                x1={padX}
                x2={viewWidth - padX}
                y1={y}
                y2={y}
                stroke="currentColor"
                className="text-border/60"
                strokeWidth="1"
              />
            );
          })}

          {activePoint && (
            <line
              x1={activePoint.x}
              x2={activePoint.x}
              y1={padTop}
              y2={baselineY}
              stroke={color}
              strokeDasharray="3 4"
              strokeWidth="1.2"
              opacity="0.7"
            />
          )}

          {showArea && areaPath && (
            <path d={areaPath} fill={`url(#${gradientId})`} />
          )}

          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={color}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          )}

          {points.map((point, index) => (
            <g
              key={data[index].label}
              tabIndex={0}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              onFocus={() => setHoveredIndex(index)}
              onBlur={() => setHoveredIndex(null)}
              className="cursor-pointer outline-none"
            >
              <rect
                x={point.x - chartW / Math.max(2, data.length * 2)}
                y={0}
                width={chartW / Math.max(1, data.length)}
                height={viewHeight}
                fill="transparent"
              />
              {hoveredIndex === index && (
                <circle cx={point.x} cy={point.y} r="9" fill={color} opacity="0.2" />
              )}
              <circle
                cx={point.x}
                cy={point.y}
                r={hoveredIndex === index ? "5.5" : "3.5"}
                fill={color}
                stroke="var(--card)"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          ))}
        </svg>

        {activeDatum && activePoint && (
          <div
            className={cn(
              "pointer-events-none absolute top-2 z-20 min-w-[140px] rounded-lg border border-border bg-popover px-3 py-2 text-[11px] shadow-lg",
              hoveredIndex !== null && hoveredIndex > data.length / 2
                ? "-translate-x-full"
                : "-translate-x-1/2",
              hoveredIndex === 0 && "translate-x-0",
            )}
            style={{
              left: `${(activePoint.x / viewWidth) * 100}%`,
            }}
          >
            <p className="font-semibold text-foreground">
              {activeDatum.tooltipTitle ?? activeDatum.label}
            </p>
            {activeDatum.tooltipSub && (
              <p className="text-[10px] text-muted-foreground">
                {activeDatum.tooltipSub}
              </p>
            )}
            <p className="mt-1 font-heading text-xs font-bold" style={{ color }}>
              {formatValue(activeDatum.value)}
            </p>
          </div>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between px-2 text-[10px] text-muted-foreground">
        {data.map((item) => (
          <span key={item.label} className="truncate whitespace-nowrap">
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}
