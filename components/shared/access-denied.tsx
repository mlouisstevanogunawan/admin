"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ROLE_LABELS } from "@/config/permissions";
import type { AdminRole } from "@/types/admin";

type AccessDeniedProps = {
  pathname: string;
  role: AdminRole;
};

export function AccessDenied({ pathname, role }: AccessDeniedProps) {
  return (
    <div className="grid min-h-[60vh] place-items-center p-4">
      <Card className="w-full max-w-md rounded-xl border-border shadow-none">
        <CardContent className="grid justify-items-center gap-4 p-8 text-center">
          <div className="grid size-12 place-items-center rounded-full border border-rose-500/25 bg-rose-500/10 text-rose-500">
            <ShieldAlert className="size-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-heading text-lg font-bold text-foreground">
              Akses Dibatasi (403)
            </h1>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Role <strong className="text-foreground">{ROLE_LABELS[role]}</strong>{" "}
              tidak memiliki izin untuk membuka halaman{" "}
              <code className="rounded bg-secondary px-1.5 py-0.5 text-[11px]">
                {pathname}
              </code>
              .
            </p>
          </div>
          <Button asChild size="sm">
            <Link href="/">Kembali ke Dashboard</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
