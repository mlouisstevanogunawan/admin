import { Badge } from "@/components/ui/badge";

function resolveStatusVariant(value: string) {
  const normalized = value.toLowerCase();
  if (
    normalized.includes("batal") ||
    normalized.includes("tolak") ||
    normalized.includes("gagal")
  ) {
    return "destructive" as const;
  }
  if (
    normalized.includes("tunggu") ||
    normalized.includes("proses") ||
    normalized.includes("draft")
  ) {
    return "warning" as const;
  }
  if (normalized.includes("konfirmasi")) {
    return "info" as const;
  }
  return "success" as const;
}

export function StatusBadge({ value }: { value: string }) {
  return <Badge variant={resolveStatusVariant(value)}>{value}</Badge>;
}
