"use client";

import { Check, Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export type ThemeMode = "light" | "dark" | "system";

type ThemeSelectorProps = {
  value: ThemeMode;
  onChange: (mode: ThemeMode) => void;
};

const OPTIONS: { id: ThemeMode; label: string; Icon: typeof Sun }[] = [
  { id: "light", label: "Terang", Icon: Sun },
  { id: "dark", label: "Gelap", Icon: Moon },
  { id: "system", label: "Sistem (Otomatis)", Icon: Monitor },
];

export function ThemeSelector({ value, onChange }: ThemeSelectorProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {OPTIONS.map((option) => {
        const Icon = option.Icon;
        const selected = value === option.id;

        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            className={cn(
              "grid gap-2.5 rounded-xl border p-2.5 text-left transition-all cursor-pointer",
              selected
                ? "border-[#107c61] ring-1 ring-[#107c61]/30"
                : "border-border hover:border-primary/40",
            )}
          >
            <div className="h-16 w-full overflow-hidden rounded-lg border border-border">
              {option.id === "light" && (
                <div className="flex h-full flex-col justify-between bg-white p-2">
                  <div className="flex gap-1">
                    <span className="size-1.5 rounded-full bg-zinc-300" />
                    <span className="size-1.5 rounded-full bg-zinc-300" />
                    <span className="size-1.5 rounded-full bg-zinc-300" />
                  </div>
                  <div className="space-y-1">
                    <div className="h-1.5 w-10 rounded bg-zinc-800" />
                    <div className="h-1 w-16 rounded bg-zinc-200" />
                  </div>
                  <div className="ml-auto h-2 w-4 rounded-sm bg-emerald-500" />
                </div>
              )}
              {option.id === "dark" && (
                <div className="flex h-full flex-col justify-between bg-zinc-950 p-2">
                  <div className="flex gap-1">
                    <span className="size-1.5 rounded-full bg-zinc-700" />
                    <span className="size-1.5 rounded-full bg-zinc-700" />
                    <span className="size-1.5 rounded-full bg-zinc-700" />
                  </div>
                  <div className="space-y-1">
                    <div className="h-1.5 w-10 rounded bg-zinc-100" />
                    <div className="h-1 w-16 rounded bg-zinc-700" />
                  </div>
                  <div className="ml-auto h-2 w-4 rounded-sm bg-emerald-500" />
                </div>
              )}
              {option.id === "system" && (
                <div className="grid h-full grid-cols-2">
                  <div className="flex flex-col justify-between bg-white p-2">
                    <span className="h-1.5 w-6 rounded bg-zinc-800" />
                    <span className="h-2 w-5 rounded-sm bg-emerald-500" />
                  </div>
                  <div className="flex flex-col justify-between bg-zinc-950 p-2">
                    <span className="h-1.5 w-6 rounded bg-zinc-100" />
                    <span className="ml-auto h-2 w-5 rounded-sm bg-emerald-500" />
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 px-0.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-foreground">
                <Icon
                  className={cn(
                    "size-3.5",
                    option.id === "light"
                      ? "text-amber-500"
                      : option.id === "dark"
                        ? "text-blue-500"
                        : "text-muted-foreground",
                  )}
                />
                {option.label}
              </span>
              {selected && <Check className="size-3.5 text-[#107c61]" />}
            </div>
          </button>
        );
      })}
    </div>
  );
}
