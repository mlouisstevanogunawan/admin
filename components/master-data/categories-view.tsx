"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { Row } from "@/types/admin";

type CategoriesViewProps = {
  rows: Row[];
  packageCountsByCategory: Record<string, number>;
  loading: boolean;
  error: string;
  onAddCategory: () => void;
  onEdit: (row: Row) => void;
  onDelete: (row: Row) => void;
};

export function CategoriesView({
  rows,
  packageCountsByCategory,
  loading,
  error,
  onAddCategory,
  onEdit,
  onDelete,
}: CategoriesViewProps) {
  const [collapsedGroups, setCollapsedGroups] = useState<string[]>([]);

  const grouped = useMemo(() => {
    const groups = new Map<string, { label: string; items: Row[] }>();
    for (const row of rows) {
      const groupName =
        row.category && row.category !== "—" && row.category !== "Umum"
          ? row.category
          : "Umrah";
      const existing = groups.get(groupName) ?? { label: groupName, items: [] };
      existing.items.push(row);
      groups.set(groupName, existing);
    }
    return Array.from(groups.values()).sort((a, b) =>
      a.label.localeCompare(b.label),
    );
  }, [rows]);

  function toggleGroup(label: string) {
    setCollapsedGroups((current) =>
      current.includes(label)
        ? current.filter((item) => item !== label)
        : [...current, label],
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-xl font-bold tracking-tight text-foreground">
            Kategori
          </h1>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Sesuai PRD, platform UmrohQ khusus mengelola paket Umrah (Reguler, VIP, Plus, Rombongan) — tidak mendukung Haji atau wisata umum.
          </p>
        </div>
        <Button
          size="sm"
          onClick={onAddCategory}
          className="h-8 gap-1.5 rounded-lg bg-[#107c61] px-3 text-xs font-medium text-white hover:bg-[#0d6952] border-0"
        >
          <Plus className="size-3.5" />
          Tambah Kategori
        </Button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
        >
          Gagal memuat data: {error}
        </div>
      )}

      <div className="space-y-3.5">
        {grouped.map((group) => {
          const isCollapsed = collapsedGroups.includes(group.label);
          const groupPkgCount =
            packageCountsByCategory[group.label.toLowerCase()] ??
            group.items.reduce(
              (sum, item) =>
                sum + (packageCountsByCategory[item.name.toLowerCase()] ?? 0),
              0,
            );

          return (
            <Card
              key={group.label}
              className="overflow-hidden rounded-xl border-border shadow-none"
            >
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex items-baseline gap-2">
                  <strong className="text-xs font-bold text-foreground">
                    {group.label}
                  </strong>
                  <span className="text-[11px] text-muted-foreground">
                    {groupPkgCount} paket
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    Aktif
                  </span>
                  <button
                    type="button"
                    aria-label={isCollapsed ? "Buka grup" : "Tutup grup"}
                    onClick={() => toggleGroup(group.label)}
                    className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
                  >
                    {isCollapsed ? (
                      <ChevronDown className="size-4" />
                    ) : (
                      <ChevronUp className="size-4" />
                    )}
                  </button>
                </div>
              </div>

              {!isCollapsed && (
                <div className="space-y-2 border-t border-border/70 bg-muted/20 p-3">
                  {group.items.map((item) => {
                    const itemPkgCount =
                      packageCountsByCategory[item.name.toLowerCase()] ?? 0;
                    const active = !/nonaktif|draft|batal/i.test(item.status);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3.5 py-2.5"
                      >
                        <div className="flex items-baseline gap-2">
                          <span className="text-[11.5px] font-semibold text-foreground">
                            {item.name}
                          </span>
                          <span className="text-[10.5px] text-muted-foreground">
                            {itemPkgCount} paket
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "text-[11px] font-semibold",
                              active
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-muted-foreground",
                            )}
                          >
                            {item.status}
                          </span>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`Aksi ${item.name}`}
                              >
                                <MoreHorizontal className="size-3.5" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent align="end" className="w-36 p-1">
                              <button
                                type="button"
                                onClick={() => onEdit(item)}
                                className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-xs text-foreground hover:bg-secondary cursor-pointer"
                              >
                                <Pencil className="size-3.5 text-muted-foreground" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => onDelete(item)}
                                className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-xs text-destructive hover:bg-destructive/10 cursor-pointer"
                              >
                                <Trash2 className="size-3.5" />
                                Hapus
                              </button>
                            </PopoverContent>
                          </Popover>
                        </div>
                      </div>
                    );
                  })}

                  <div className="flex justify-end pt-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onAddCategory}
                      className="h-7 gap-1 px-2 text-[11px] text-muted-foreground hover:text-primary"
                    >
                      <Plus className="size-3" />
                      Tambah Sub Kategori
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          );
        })}

        {grouped.length === 0 && (
          <Card className="rounded-xl border-border p-10 text-center shadow-none">
            <p className="text-xs text-muted-foreground">
              {loading
                ? "Memuat data kategori..."
                : "Belum ada kategori tersimpan. Klik Tambah Kategori untuk mulai."}
            </p>
          </Card>
        )}
      </div>
    </section>
  );
}
