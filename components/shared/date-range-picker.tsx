"use client";

import { useState } from "react";
import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  createPresetDateRange,
  formatRangeButtonLabel,
} from "@/lib/analytics";
import { formatDateInputValue } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DateRange } from "@/types/admin";

type DateRangePickerProps = {
  value: DateRange;
  onChange: (range: DateRange) => void;
};

const PRESETS: { id: "7d" | "30d" | "90d" | "all"; label: string }[] = [
  { id: "7d", label: "7 hari" },
  { id: "30d", label: "30 hari" },
  { id: "90d", label: "90 hari" },
  { id: "all", label: "Semua" },
];

export function DateRangePicker({ value, onChange }: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [startInput, setStartInput] = useState(() =>
    formatDateInputValue(value.start),
  );
  const [endInput, setEndInput] = useState(() =>
    formatDateInputValue(value.end),
  );

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) {
      setStartInput(formatDateInputValue(value.start));
      setEndInput(formatDateInputValue(value.end));
    }
  }

  function applyPreset(preset: "7d" | "30d" | "90d" | "all") {
    const next = createPresetDateRange(preset);
    onChange(next);
    setOpen(false);
  }

  function applyCustom() {
    const start = new Date(`${startInput}T00:00:00`);
    const end = new Date(`${endInput}T23:59:59.999`);
    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      start > end
    ) {
      return;
    }
    onChange({ start, end, preset: "custom" });
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-2 rounded-lg bg-card px-3 text-[11.5px] font-medium text-foreground shadow-none"
        >
          <Calendar className="size-3.5 text-muted-foreground" />
          <span>{formatRangeButtonLabel(value)}</span>
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[276px] space-y-3 p-3.5">
        <div>
          <p className="mb-2 text-[11px] font-semibold text-foreground">
            Rentang Cepat
          </p>
          <div className="grid grid-cols-4 gap-1.5">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={cn(
                  "h-7 rounded-md border text-[10.5px] font-medium transition-colors cursor-pointer",
                  value.preset === preset.id
                    ? "border-primary bg-accent text-accent-foreground"
                    : "border-border bg-background text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-2.5 border-t border-border pt-3">
          <div className="grid gap-1">
            <Label htmlFor="range-start" className="text-[10.5px]">
              Dari Tanggal
            </Label>
            <Input
              id="range-start"
              type="date"
              value={startInput}
              onChange={(event) => setStartInput(event.target.value)}
              className="h-8 text-[11px]"
            />
          </div>
          <div className="grid gap-1">
            <Label htmlFor="range-end" className="text-[10.5px]">
              Sampai Tanggal
            </Label>
            <Input
              id="range-end"
              type="date"
              value={endInput}
              onChange={(event) => setEndInput(event.target.value)}
              className="h-8 text-[11px]"
            />
          </div>
          <Button size="sm" onClick={applyCustom} className="mt-1 w-full">
            Terapkan Rentang
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
