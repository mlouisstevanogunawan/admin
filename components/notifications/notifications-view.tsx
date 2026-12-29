"use client";

import Link from "next/link";
import { ArrowRight, Bell, FileText } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatMoney } from "@/lib/format";
import type { Row } from "@/types/admin";

type NotificationsViewProps = {
  bookings: Row[];
};

export function NotificationsView({ bookings }: NotificationsViewProps) {
  const items = bookings.slice(0, 20);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-xl font-bold tracking-tight text-foreground">
            Notifikasi
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Aktivitas pesanan terbaru dari Supabase Realtime
          </p>
        </div>

        <Button asChild variant="outline" size="sm">
          <Link href="/bookings">
            Lihat Semua Pesanan
            <ArrowRight className="size-3.5" />
          </Link>
        </Button>
      </div>

      <Card className="overflow-hidden rounded-xl border-border shadow-none">
        <CardContent className="divide-y divide-border/70 p-0">
          {items.map((booking) => (
            <div
              key={booking.id}
              className="flex flex-wrap items-center gap-3 px-4 py-3.5 hover:bg-muted/40"
            >
              <div className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-primary">
                <FileText className="size-4" />
              </div>
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="truncate text-xs font-semibold text-foreground">
                  Pesanan {booking.code} · {booking.name}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {booking.detail} · {formatMoney(booking.amount)}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <StatusBadge value={booking.status} />
                <span className="text-[10.5px] text-muted-foreground whitespace-nowrap">
                  {booking.date}
                </span>
              </div>
            </div>
          ))}

          {items.length === 0 && (
            <div className="grid justify-items-center gap-2 py-12 text-center">
              <Bell className="size-6 text-muted-foreground/60" />
              <p className="text-xs text-muted-foreground">
                Belum ada notifikasi pesanan terbaru.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
