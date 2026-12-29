import type { Column, Row } from "@/types/admin";

export function exportRowsToCsv(
  rows: Row[],
  columns: Column[],
  filenamePrefix: string,
): boolean {
  if (!rows.length) return false;

  const lines = [
    columns.map((column) => column.label).join(","),
    ...rows.map((row) =>
      columns
        .map((column) => `"${String(row[column.key]).replaceAll('"', '""')}"`)
        .join(","),
    ),
  ];

  const blob = new Blob([lines.join("\n")], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filenamePrefix.toLowerCase().replaceAll(" ", "-")}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  return true;
}
