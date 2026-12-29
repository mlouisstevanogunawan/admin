import { Eye } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Column, Row } from "@/types/admin";

type DataTableProps = {
  columns: Column[];
  rows: Row[];
  loading: boolean;
  hasSearch: boolean;
  onViewDetail: (row: Row) => void;
};

export function DataTable({
  columns,
  rows,
  loading,
  hasSearch,
  onViewDetail,
}: DataTableProps) {
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead key={column.key}>{column.label}</TableHead>
            ))}
            <TableHead className="w-16">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              {columns.map((column) => (
                <TableCell key={column.key}>
                  {column.key === "status" || column.key === "category" ? (
                    <StatusBadge value={row[column.key]} />
                  ) : (
                    row[column.key]
                  )}
                </TableCell>
              ))}
              <TableCell>
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label={`Lihat ${row.name}`}
                  onClick={() => onViewDetail(row)}
                >
                  <Eye className="size-3.5" />
                </Button>
              </TableCell>
            </TableRow>
          ))}

          {rows.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={columns.length + 1}
                className="h-24 text-center text-muted-foreground"
              >
                {loading
                  ? "Memuat data..."
                  : hasSearch
                    ? "Tidak ada data yang cocok."
                    : "Belum ada data untuk modul ini."}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Card>
  );
}
