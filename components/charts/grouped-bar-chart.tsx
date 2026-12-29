"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { GroupedBarDatum } from "@/types/admin";

type GroupedBarChartProps = {
  data: GroupedBarDatum[];
  legend: { key: string; label: string; color: string }[];
  formatValue?: (value: number) => string;
  heightClass?: string;
};

export function GroupedBarChart({
  data,
  legend,
  formatValue = (v) => String(v),
  heightClass = "h-48",
}: GroupedBarChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const maxValue = Math.max(
    1,
    ...data.flatMap((group) => group.values.map((item) => item.value)),
  );

  return (
    <div className="space-y-4 overflow-x-auto">
      <div className={cn("relative min-w-[300px] pt-4", heightClass)}>
        {/* Garis grid horizontal tipis */}
        <div className="pointer-events-none absolute inset-x-0 top-4 bottom-6 flex flex-col justify-between">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="w-full border-t border-border/50" />
          ))}
        </div>

        <div className="relative z-10 flex h-full items-end justify-around gap-2">
          {data.map((group, groupIndex) => {
            const isHovered = hoveredIndex === groupIndex;
            const isDimmed = hoveredIndex !== null && hoveredIndex !== groupIndex;

            return (
              <div
                key={group.label}
                tabIndex={0}
                onMouseEnter={() => setHoveredIndex(groupIndex)}
                onMouseLeave={() => setHoveredIndex(null)}
                onFocus={() => setHoveredIndex(groupIndex)}
                onBlur={() => setHoveredIndex(null)}
                className={cn(
                  "relative flex h-full flex-1 flex-col items-center justify-end gap-2 outline-none transition-opacity",
                  isDimmed && "opacity-45",
                )}
              >
                {isHovered && (
                  <div
                    className={cn(
                      "pointer-events-none absolute bottom-[calc(100%-8px)] z-30 w-44 rounded-lg border border-border bg-popover p-2.5 text-[10.5px] shadow-lg",
                      groupIndex === 0
                        ? "left-0"
                        : groupIndex === data.length - 1
                          ? "right-0"
                          : "left-1/2 -translate-x-1/2",
                    )}
                  >
                    <p className="mb-1.5 border-b border-border pb-1 font-semibold text-foreground">
                      {group.label}
                    </p>
                    <div className="space-y-1">
                      {group.values.map((item) => (
                        <div
                          key={item.key}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                            <span
                              className="size-2 rounded-[2px]"
                              style={{ backgroundColor: item.color }}
                            />
                            {item.label}
                          </span>
                          <strong className="font-semibold text-foreground">
                            {formatValue(item.value)}
                          </strong>
                        </div>
                      ))}
                    </div>
                    {group.subtitle && (
                      <p className="mt-1.5 border-t border-border pt-1 text-[10px] font-medium text-primary">
                        {group.subtitle}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex h-[calc(100%-24px)] w-full items-end justify-center gap-1.5">
                  {group.values.map((item) => {
                    const heightPct = item.value > 0 ? Math.max(4, (item.value / maxValue) * 100) : 1.5;
                    return (
                      <span
                        key={item.key}
                        className="w-3.5 rounded-t-[4px] transition-all duration-300 sm:w-4 md:w-5"
                        style={{
                          height: `${heightPct}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    );
                  })}
                </div>

                <span className="h-4 text-[10px] text-muted-foreground whitespace-nowrap">
                  {group.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-muted-foreground">
        {legend.map((item) => (
          <span key={item.key} className="inline-flex items-center gap-1.5">
            <span
              className="size-2 rounded-[2px]"
              style={{ backgroundColor: item.color }}
            />
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}
