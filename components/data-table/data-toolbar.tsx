import { ArrowDownToLine, Check, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type DataToolbarProps = {
  section: string;
  search: string;
  filterStatus: string;
  statuses: string[];
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onExportCsv: () => void;
};

export function DataToolbar({
  section,
  search,
  filterStatus,
  statuses,
  onSearchChange,
  onStatusChange,
  onExportCsv,
}: DataToolbarProps) {
  const options = ["Semua Status", ...statuses];
  const placeholder =
    section === "Daftar Pesanan"
      ? "Cari ID pesanan / nama paket..."
      : `Cari ${section.toLowerCase()}...`;

  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder={placeholder}
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          className="h-9 rounded-lg bg-card pl-9 text-xs"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className={cn(
                "h-9 flex-1 sm:flex-none gap-1.5 rounded-lg bg-card px-3 text-xs font-medium",
                filterStatus !== "Semua Status" &&
                  "border-primary bg-accent text-accent-foreground",
              )}
            >
              <SlidersHorizontal className="size-3.5" />
              {filterStatus === "Semua Status" ? "Filter" : filterStatus}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-52 p-1.5">
            <p className="px-2 py-1.5 text-[10.5px] font-semibold text-muted-foreground">
              Filter Status
            </p>
            {options.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => onStatusChange(status)}
                className={cn(
                  "flex h-8 w-full items-center justify-between rounded-md px-2 text-left text-xs transition-colors cursor-pointer",
                  filterStatus === status
                    ? "bg-accent font-semibold text-accent-foreground"
                    : "text-foreground hover:bg-secondary",
                )}
              >
                <span className="truncate">{status}</span>
                {filterStatus === status && <Check className="size-3.5 shrink-0" />}
              </button>
            ))}
          </PopoverContent>
        </Popover>

        <Button
          variant="outline"
          size="sm"
          onClick={onExportCsv}
          className="h-9 gap-1.5 rounded-lg bg-card px-3 text-xs font-medium"
        >
          <ArrowDownToLine className="size-3.5" />
          Export CSV
        </Button>
      </div>
    </div>
  );
}
