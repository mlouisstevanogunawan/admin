import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Row } from "@/types/admin";

type DetailSheetProps = {
  row: Row | null;
  onClose: () => void;
  onEdit: (row: Row) => void;
};

export function DetailSheet({ row, onClose, onEdit }: DetailSheetProps) {
  const fields = row
    ? [
        ["Nama", row.name],
        ["Detail", row.detail],
        ["Status", row.status],
        ["Nominal", row.value],
        ["Kategori", row.category],
        ["Tanggal", row.date],
        ["Travel", row.travel],
      ]
    : [];

  return (
    <Sheet open={Boolean(row)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right">
        <SheetHeader>
          <span className="text-[10px] font-bold tracking-widest text-primary uppercase">
            Data Supabase
          </span>
          <SheetTitle>{row?.name ?? "Detail Data"}</SheetTitle>
          <SheetDescription className="break-all font-mono text-[10px]">
            {row?.id}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-4">
          <Card>
            <CardContent className="divide-y divide-border/70 p-0">
              {fields.map(([label, value]) => (
                <div key={label} className="grid gap-1 px-4 py-3">
                  <small className="text-[10px] text-muted-foreground">
                    {label}
                  </small>
                  <strong className="text-xs font-medium text-foreground">
                    {value}
                  </strong>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <SheetFooter>
          <Button variant="outline" onClick={onClose}>
            Tutup
          </Button>
          {row && <Button onClick={() => onEdit(row)}>Edit data</Button>}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
