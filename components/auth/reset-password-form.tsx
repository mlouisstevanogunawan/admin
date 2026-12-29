"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSupabaseClient } from "@/lib/supabase";

export function ResetPasswordForm() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const client = getSupabaseClient();
    if (!client) {
      setError("Konfigurasi Supabase belum tersedia.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();

    setError("");
    setSubmitting(true);
    const { error: resetError } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    setSubmitting(false);

    if (resetError) {
      setError(resetError.message);
      return;
    }

    setSent(true);
  }

  return (
    <main className="grid min-h-screen w-full place-items-center bg-background p-5">
      <Card className="w-full max-w-[390px] rounded-xl border-border bg-card shadow-none">
        <CardContent className="p-7">
          <div className="grid gap-5">
            <BrandLogo size="lg" suffix="Admin" className="justify-center py-1" />

            {sent ? (
              <div className="grid justify-items-center gap-3 text-center">
                <div className="grid size-11 place-items-center rounded-full bg-emerald-500/10 text-emerald-600">
                  <CheckCircle2 className="size-6" />
                </div>
                <div className="space-y-1">
                  <h1 className="font-heading text-base font-bold text-foreground">
                    Tautan Terkirim
                  </h1>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Silakan periksa kotak masuk email kamu untuk mengatur ulang kata sandi.
                  </p>
                </div>
                <Button asChild variant="outline" size="sm" className="mt-2 w-full">
                  <Link href="/login">Kembali ke Halaman Masuk</Link>
                </Button>
              </div>
            ) : (
              <form
                onSubmit={(event) => void handleSubmit(event)}
                className="grid gap-4"
              >
                <div className="space-y-1 text-center">
                  <h1 className="font-heading text-base font-bold text-foreground">
                    Reset Kata Sandi
                  </h1>
                  <p className="text-xs text-muted-foreground">
                    Masukkan email akun untuk menerima tautan reset password dari Supabase.
                  </p>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="reset-email" className="text-xs font-semibold">
                    Email
                  </Label>
                  <Input
                    id="reset-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="admin@umrahqu.id"
                    className="h-10 rounded-lg bg-background px-3 text-xs"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-[11px] text-destructive"
                  >
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={submitting}
                  className="h-10 w-full rounded-lg bg-[#107c61] text-xs font-semibold text-white hover:bg-[#0d6952] border-0"
                >
                  {submitting ? "Mengirim..." : "Kirim Tautan Reset"}
                </Button>

                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="size-3.5" />
                  Kembali ke Login
                </Link>
              </form>
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
