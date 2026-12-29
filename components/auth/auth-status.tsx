import { BrandLogo } from "@/components/shared/brand-logo";
import { Card, CardContent } from "@/components/ui/card";

export function UnconfiguredNotice() {
  return (
    <main className="grid min-h-screen w-full place-items-center bg-background p-5">
      <Card className="w-full max-w-sm">
        <CardContent className="grid gap-4 p-6 text-center">
          <BrandLogo className="justify-center" />
          <div className="space-y-1.5">
            <h1 className="font-heading text-lg font-semibold">
              Supabase belum dikonfigurasi
            </h1>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Isi{" "}
              <code className="rounded bg-secondary px-1 py-0.5 text-[11px]">
                NEXT_PUBLIC_SUPABASE_URL
              </code>{" "}
              dan{" "}
              <code className="rounded bg-secondary px-1 py-0.5 text-[11px]">
                NEXT_PUBLIC_SUPABASE_ANON_KEY
              </code>{" "}
              pada{" "}
              <code className="rounded bg-secondary px-1 py-0.5 text-[11px]">
                .env.local
              </code>
              , lalu mulai ulang server.
            </p>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}

export function SessionLoadingScreen() {
  return (
    <main className="grid min-h-screen w-full place-items-center bg-background p-5">
      <Card className="w-full max-w-xs">
        <CardContent className="grid justify-items-center gap-3 p-6 text-center">
          <div className="size-6 animate-spin rounded-full border-2 border-border border-t-primary" />
          <p className="text-xs text-muted-foreground">
            Memeriksa sesi admin...
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
