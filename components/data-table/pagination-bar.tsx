import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type PaginationBarProps = {
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
};

export function PaginationBar({
  page,
  pageSize,
  totalPages,
  totalItems,
  onPageChange,
  onPageSizeChange,
}: PaginationBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 text-[11px] text-muted-foreground sm:justify-end sm:gap-3 sm:text-[11.5px]">
      <div className="flex items-center gap-2">
        <span className="hidden sm:inline">Per halaman</span>
        <Select
          value={String(pageSize)}
          onValueChange={(value) => onPageSizeChange(Number(value))}
        >
          <SelectTrigger className="h-8 w-[68px] rounded-md bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="10">10</SelectItem>
            <SelectItem value="25">25</SelectItem>
            <SelectItem value="50">50</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <span className="font-medium text-foreground">
        Halaman {page} dari {totalPages}{" "}
        <span className="font-normal text-muted-foreground">
          ({totalItems})
        </span>
      </span>

      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon-sm"
          disabled={page <= 1}
          aria-label="Halaman pertama"
          onClick={() => onPageChange(1)}
          className="size-8 rounded-md bg-card"
        >
          <ChevronsLeft className="size-3.5" />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          disabled={page <= 1}
          aria-label="Sebelumnya"
          onClick={() => onPageChange(page - 1)}
          className="size-8 rounded-md bg-card"
        >
          <ChevronLeft className="size-3.5" />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          disabled={page >= totalPages}
          aria-label="Berikutnya"
          onClick={() => onPageChange(page + 1)}
          className="size-8 rounded-md bg-card"
        >
          <ChevronRight className="size-3.5" />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          disabled={page >= totalPages}
          aria-label="Halaman terakhir"
          onClick={() => onPageChange(totalPages)}
          className="size-8 rounded-md bg-card"
        >
          <ChevronsRight className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
