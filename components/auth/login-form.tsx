"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resolveAdminRole } from "@/config/permissions";
import { getErrorMessage } from "@/lib/format";
import { getSupabaseClient } from "@/lib/supabase";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const client = getSupabaseClient();
    if (!client) {
      setError("Konfigurasi Supabase belum tersedia.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    setError("");
    setSubmitting(true);

    let errorMessage: string | null = null;
    try {
      const { error: signInError } = await client.auth.signInWithPassword({
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
      });
      errorMessage = signInError?.message ?? null;
    } catch (signInError) {
      setError(getErrorMessage(signInError, "Tidak dapat menghubungi Supabase."));
      setSubmitting(false);
      return;
    }

    if (errorMessage) {
      setError(errorMessage);
      setSubmitting(false);
      return;
    }

    const { data, error: sessionError } = await client.auth.getSession();
    const resolvedRole = resolveAdminRole(data.session?.user.app_metadata);

    if (sessionError || !resolvedRole) {
      await client.auth.signOut();
      setError(
        sessionError?.message ??
          "Akun ini tidak memiliki akses dashboard (wajib role admin, operational, atau finance).",
      );
      setSubmitting(false);
      return;
    }

    router.replace("/");
  }

  return (
    <main className="grid min-h-screen w-full place-items-center bg-background p-5">
      <Card className="w-full max-w-[390px] rounded-xl border-border bg-card shadow-none">
        <CardContent className="p-7">
          <form
            className="grid gap-5"
            onSubmit={(event) => void handleSignIn(event)}
          >
            <BrandLogo size="lg" suffix="Admin" className="justify-center py-1" />

            <div className="grid gap-2">
              <Label
                htmlFor="login-email"
                className="text-xs font-semibold text-foreground"
              >
                Email
              </Label>
              <Input
                id="login-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="Email..."
                className="h-10 rounded-lg bg-background px-3 text-xs"
              />
            </div>

            <div className="grid gap-2">
              <div className="flex items-center justify-between gap-2">
                <Label
                  htmlFor="login-password"
                  className="text-xs font-semibold text-foreground"
                >
                  Kata Sandi
                </Label>
                <Link
                  href="/reset-password"
                  className="text-[11px] font-medium text-primary hover:underline"
                >
                  Lupa kata sandi?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="h-10 rounded-lg bg-background pr-10 pl-3 text-xs"
                />
                <button
                  type="button"
                  aria-label={
                    showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"
                  }
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-2.5 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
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
              className="mt-1 h-10 w-full rounded-lg bg-[#107c61] text-xs font-semibold text-white hover:bg-[#0d6952] border-0"
            >
              {submitting ? "Memverifikasi..." : "Masuk"}
            </Button>

            <p className="text-center text-[10.5px] text-muted-foreground">
              Akses khusus role: Admin, Operational, dan Finance.
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
