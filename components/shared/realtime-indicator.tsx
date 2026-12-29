import { cn } from "@/lib/utils";
import type { RealtimeStatus } from "@/types/admin";

type RealtimeIndicatorProps = {
  status: RealtimeStatus;
  className?: string;
};

export function RealtimeIndicator({ status, className }: RealtimeIndicatorProps) {
  const label =
    status === "connected"
      ? "Realtime aktif"
      : status === "error"
        ? "Menghubungkan ulang Realtime..."
        : "Menghubungkan Realtime...";

  return (
    <span
      role="status"
      className={cn(
        "inline-flex items-center gap-1.5 text-[11px] text-muted-foreground",
        className,
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          status === "error"
            ? "bg-destructive"
            : "bg-primary animate-pulse",
        )}
      />
      {label}
    </span>
  );
}
