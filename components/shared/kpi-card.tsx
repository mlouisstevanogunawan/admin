import { TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type KpiCardProps = {
  label: string;
  value: string;
  badge?: string | null;
  positive?: boolean;
};

export function KpiCard({
  label,
  value,
  badge,
  positive = true,
}: KpiCardProps) {
  const isNegative = badge ? badge.startsWith("-") || !positive : false;

  return (
    <Card className="rounded-xl border-border shadow-none transition-colors hover:border-primary/40">
      <CardContent className="p-3 sm:p-4">
        <div className="flex flex-wrap items-start justify-between gap-1.5">
          <span className="text-[11px] font-medium text-muted-foreground sm:text-[11.5px]">
            {label}
          </span>
          {badge && (
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-0.5 text-[10px] font-semibold",
                isNegative ? "text-rose-500" : "text-emerald-600 dark:text-emerald-400",
              )}
            >
              {isNegative ? (
                <TrendingDown className="size-3" />
              ) : (
                <TrendingUp className="size-3" />
              )}
              {badge}
            </span>
          )}
        </div>
        <strong className="mt-2 block font-heading text-lg font-bold tracking-tight text-foreground sm:mt-2.5 sm:text-2xl">
          {value}
        </strong>
      </CardContent>
    </Card>
  );
}
