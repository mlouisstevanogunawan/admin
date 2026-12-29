"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import {
  AlertTriangle,
  Bell,
  Building2,
  Camera,
  HelpCircle,
  Palette,
  Shield,
  SlidersHorizontal,
  User,
} from "lucide-react";
import { PasswordDialog } from "@/components/settings/password-dialog";
import {
  ThemeSelector,
  type ThemeMode,
} from "@/components/settings/theme-selector";
import { UmrahQuMark } from "@/components/shared/brand-logo";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { getSupabaseClient } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import type { AdminProfile } from "@/types/admin";

type SettingsTab =
  | "profile"
  | "company"
  | "platform"
  | "account"
  | "appearance"
  | "notifications";

type SettingsViewProps = {
  themeMode: ThemeMode;
  profile: AdminProfile;
  isSuperAdmin?: boolean;
  onThemeModeChange: (mode: ThemeMode) => void;
  onProfileChange: (patch: Partial<AdminProfile>) => void;
  onSignOut: () => void;
  onNotify: (message: string) => void;
};

const TABS: { id: SettingsTab; label: string; Icon: typeof User }[] = [
  { id: "profile", label: "Profil Saya", Icon: User },
  { id: "company", label: "Profil Perusahaan", Icon: Building2 },
  { id: "platform", label: "Konfigurasi Platform", Icon: SlidersHorizontal },
  { id: "account", label: "Akun Pengguna", Icon: Shield },
  { id: "appearance", label: "Tampilan", Icon: Palette },
  { id: "notifications", label: "Notifikasi", Icon: Bell },
];

const COMPANY_KEY = "umrahqu-company-profile";
const PLATFORM_KEY = "umrahqu-platform-config";
const BRAND_ICON_KEY = "umrahqu-brand-icon";
const FONT_KEY = "umrahqu-admin-font";
const NOTIF_KEY = "umrahqu-notif-prefs";

function compressImage(
  file: File,
  maxSize: number,
  onDone: (dataUrl: string) => void,
) {
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result !== "string") return;
    if (file.type === "image/svg+xml") {
      onDone(reader.result);
      return;
    }
    const img = new Image();
    img.onload = () => {
      const ratio = Math.min(1, maxSize / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * ratio));
      const height = Math.max(1, Math.round(img.height * ratio));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        onDone(reader.result as string);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      onDone(canvas.toDataURL("image/webp", 0.86));
    };
    img.onerror = () => onDone(reader.result as string);
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

type FontOptionId =
  | "sf-pro"
  | "inter"
  | "dm-sans"
  | "outfit"
  | "plus-jakarta"
  | "poppins"
  | "manrope"
  | "nunito"
  | "geist"
  | "ibm-plex";

const FONT_OPTIONS: { id: FontOptionId; label: string; stack: string }[] = [
  {
    id: "sf-pro",
    label: "SF Pro — MacBook (Default)",
    stack:
      '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, "Segoe UI", sans-serif',
  },
  { id: "inter", label: "Inter", stack: 'var(--font-inter), "Inter", sans-serif' },
  {
    id: "geist",
    label: "Geist (Modern Apple-like)",
    stack: 'var(--font-geist), "Geist", sans-serif',
  },
  {
    id: "plus-jakarta",
    label: "Plus Jakarta Sans",
    stack: 'var(--font-plus-jakarta), "Plus Jakarta Sans", sans-serif',
  },
  {
    id: "dm-sans",
    label: "DM Sans",
    stack: 'var(--font-dm-sans), "DM Sans", sans-serif',
  },
  {
    id: "outfit",
    label: "Outfit",
    stack: 'var(--font-outfit), "Outfit", sans-serif',
  },
  {
    id: "manrope",
    label: "Manrope",
    stack: 'var(--font-manrope), "Manrope", sans-serif',
  },
  {
    id: "poppins",
    label: "Poppins",
    stack: 'var(--font-poppins), "Poppins", sans-serif',
  },
  {
    id: "nunito",
    label: "Nunito",
    stack: 'var(--font-nunito), "Nunito", sans-serif',
  },
  {
    id: "ibm-plex",
    label: "IBM Plex Sans",
    stack: 'var(--font-ibm-plex), "IBM Plex Sans", sans-serif',
  },
];

function applyFontStack(id: FontOptionId) {
  const option = FONT_OPTIONS.find((item) => item.id === id) ?? FONT_OPTIONS[0];
  document.documentElement.style.setProperty("--font-active", option.stack);
  document.body.style.fontFamily = option.stack;
}

export function SettingsView({
  themeMode,
  profile,
  isSuperAdmin = true,
  onThemeModeChange,
  onProfileChange,
  onSignOut,
  onNotify,
}: SettingsViewProps) {
  const [tab, setTab] = useState<SettingsTab>("profile");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl ?? "");
  const [brandUrl, setBrandUrl] = useState("");
  const [fullName, setFullName] = useState(profile.name || "Administrator");
  const [phone, setPhone] = useState(profile.phone || "+6281234567800");
  const [savingProfile, setSavingProfile] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [font, setFont] = useState<FontOptionId>("sf-pro");

  const [company, setCompany] = useState({
    orgName: "PT. Universal Big Data",
    brandName: "UmrahQu",
    description:
      "Platform marketplace dan ekosistem terpadu penyelenggara perjalanan ibadah umrah dan haji khusus berizin resmi di Indonesia.",
    email: "support@umrahqu.com",
    phone: "+62 21 8899 7766",
    whatsapp: "+62 811 2233 4455",
    address: "Ruko Modern Kav A16-A17, Jl Loncat Indah, Tasikmadu, Kota Malang 65143",
  });

  const [platform, setPlatform] = useState({
    commission: "2.000.000",
    cashback: "1.500.000",
    minDeposit: "10.000.000",
    setupFee: "5.000.000",
    paymentTimeoutHours: "24",
    installmentCutoffDays: "30",
  });

  const [notifs, setNotifs] = useState({
    newBooking: true,
    partnerApplication: true,
    cashbackClaim: true,
    customerComplaint: true,
  });

  useEffect(() => {
    setFullName(profile.name || "Administrator");
  }, [profile.name]);

  useEffect(() => {
    if (profile.avatarUrl !== undefined) setAvatarUrl(profile.avatarUrl);
  }, [profile.avatarUrl]);

  useEffect(() => {
    if (profile.phone) setPhone(profile.phone);
  }, [profile.phone]);

  useEffect(() => {
    try {
      const savedCompany = window.localStorage.getItem(COMPANY_KEY);
      if (savedCompany) setCompany(JSON.parse(savedCompany));
      const savedBrand = window.localStorage.getItem(BRAND_ICON_KEY);
      if (savedBrand) setBrandUrl(savedBrand);
      const savedPlatform = window.localStorage.getItem(PLATFORM_KEY);
      if (savedPlatform) setPlatform(JSON.parse(savedPlatform));
      const savedFont = window.localStorage.getItem(FONT_KEY);
      if (savedFont && FONT_OPTIONS.some((item) => item.id === savedFont)) {
        setFont(savedFont as FontOptionId);
      }
      const savedNotifs = window.localStorage.getItem(NOTIF_KEY);
      if (savedNotifs) setNotifs(JSON.parse(savedNotifs));
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
  }, []);

  useEffect(() => {
    applyFontStack(font);
    window.localStorage.setItem(FONT_KEY, font);
  }, [font]);

  function handleAvatarPick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      onNotify("Gagal: ukuran gambar maksimal 2MB.");
      return;
    }
    compressImage(file, 256, (dataUrl) => {
      setAvatarUrl(dataUrl);
      onProfileChange({ avatarUrl: dataUrl });
      if (profile.email) {
        try {
          window.localStorage.setItem(
            `umrahqu-admin-avatar-${profile.email}`,
            dataUrl,
          );
        } catch {
          // Abaikan jika quota penuh
        }
      }
      onNotify("Foto profil berhasil diperbarui.");
    });
  }

  function handleBrandPick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      onNotify("Gagal: ukuran gambar maksimal 2MB.");
      return;
    }
    compressImage(file, 256, (dataUrl) => {
      setBrandUrl(dataUrl);
      try {
        window.localStorage.setItem(BRAND_ICON_KEY, dataUrl);
      } catch {
        // Abaikan jika quota penuh
      }
      onNotify("Ikon aplikasi berhasil diperbarui.");
    });
  }

  function handleRemoveAvatar() {
    setAvatarUrl("");
    onProfileChange({ avatarUrl: "" });
    if (profile.email) {
      window.localStorage.removeItem(`umrahqu-admin-avatar-${profile.email}`);
    }
    onNotify("Foto profil dihapus.");
  }

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const client = getSupabaseClient();
    if (!client) {
      onNotify("Gagal: Supabase belum terhubung.");
      return;
    }
    const nextName = fullName.trim();
    const nextPhone = phone.trim();
    setSavingProfile(true);
    const { error } = await client.auth.updateUser({
      data: { name: nextName, phone: nextPhone },
    });
    setSavingProfile(false);
    if (error) {
      onNotify(`Gagal menyimpan profil: ${error.message}`);
      return;
    }
    onProfileChange({ name: nextName, phone: nextPhone, avatarUrl });
    if (profile.email) {
      try {
        if (avatarUrl) {
          window.localStorage.setItem(
            `umrahqu-admin-avatar-${profile.email}`,
            avatarUrl,
          );
        } else {
          window.localStorage.removeItem(
            `umrahqu-admin-avatar-${profile.email}`,
          );
        }
      } catch {
        // Abaikan jika quota penuh
      }
    }
    onNotify("Profil berhasil diperbarui.");
  }

  function handleSaveCompany(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    window.localStorage.setItem(COMPANY_KEY, JSON.stringify(company));
    onNotify("Profil perusahaan berhasil disimpan.");
  }

  function handleSavePlatform(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    window.localStorage.setItem(PLATFORM_KEY, JSON.stringify(platform));
    onNotify("Konfigurasi platform berhasil disimpan.");
  }

  function updateNotif(key: keyof typeof notifs, value: boolean) {
    const next = { ...notifs, [key]: value };
    setNotifs(next);
    window.localStorage.setItem(NOTIF_KEY, JSON.stringify(next));
    onNotify("Preferensi notifikasi diperbarui.");
  }

  return (
    <section className="space-y-4 sm:space-y-5">
      <h1 className="font-heading text-xl font-bold tracking-tight text-foreground">
        Pengaturan
      </h1>

      <div className="grid items-start gap-4 md:grid-cols-[220px_minmax(0,680px)] md:gap-5">
        <Card className="overflow-x-auto rounded-xl border-border p-1.5 shadow-none md:p-2">
          <nav className="flex gap-1 md:grid">
            {TABS.map((item) => {
              const Icon = item.Icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-left text-[12px] whitespace-nowrap transition-colors cursor-pointer md:w-full",
                    active
                      ? "bg-accent font-semibold text-accent-foreground"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </Card>

        {tab === "profile" && (
          <Card className="rounded-xl border-border shadow-none">
            <CardContent className="p-4 sm:p-6">
              <form
                onSubmit={(event) => void handleSaveProfile(event)}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-center gap-4">
                  <UserAvatar
                    name={fullName}
                    email={profile.email}
                    src={avatarUrl}
                    size="lg"
                  />
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-secondary">
                        <Camera className="size-3.5 text-muted-foreground" />
                        Unggah
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={handleAvatarPick}
                        />
                      </label>
                      {avatarUrl && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={handleRemoveAvatar}
                          className="h-8 text-xs text-muted-foreground hover:text-destructive"
                        >
                          Hapus Foto
                        </Button>
                      )}
                    </div>
                    <p className="text-[10.5px] text-muted-foreground">
                      Maks. 2MB. Format: PNG, JPG, atau WebP
                    </p>
                  </div>
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="prof-name" className="text-xs font-semibold text-foreground">
                    Nama Lengkap
                  </Label>
                  <Input
                    id="prof-name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="h-9 bg-background"
                  />
                  <p className="text-[10.5px] text-muted-foreground">
                    Nama ini akan ditampilkan pada aktivitas operasional dan catatan audit platform.
                  </p>
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="prof-email" className="text-xs font-semibold text-foreground">
                    Alamat Email
                  </Label>
                  <Input
                    id="prof-email"
                    value={profile.email}
                    disabled
                    className="h-9 bg-muted/60 text-muted-foreground"
                  />
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="prof-phone" className="text-xs font-semibold text-foreground">
                    No. Telp
                  </Label>
                  <Input
                    id="prof-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="h-9 bg-background"
                  />
                  <p className="text-[10.5px] text-muted-foreground">
                    Nomor kontak aktif yang dapat dihubungi untuk koordinasi darurat operasional.
                  </p>
                </div>

                <Button
                  type="submit"
                  disabled={savingProfile}
                  className="bg-[#107c61] text-white hover:bg-[#0d6952] border-0"
                >
                  {savingProfile ? "Menyimpan..." : "Simpan"}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {tab === "company" && (
          <Card className="rounded-xl border-border shadow-none">
            <CardContent className="p-6">
              <form onSubmit={handleSaveCompany} className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-foreground">
                    Ikon Aplikasi
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-border bg-[#15795d]/10 text-[#15795d] dark:text-[#10b981]">
                      {brandUrl ? (
                        <img
                          src={brandUrl}
                          alt="Ikon Aplikasi"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <UmrahQuMark className="size-9" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-secondary">
                        <Camera className="size-3.5 text-muted-foreground" />
                        Unggah
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          className="hidden"
                          onChange={handleBrandPick}
                        />
                      </label>
                      <p className="text-[10.5px] text-muted-foreground">
                        Ukuran file maksimal 2MB. Format: PNG, JPG, WebP atau SVG
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div className="grid gap-1.5">
                    <Label htmlFor="co-org" className="text-xs font-semibold text-foreground">
                      Nama Organisasi
                    </Label>
                    <Input
                      id="co-org"
                      value={company.orgName}
                      onChange={(e) =>
                        setCompany({ ...company, orgName: e.target.value })
                      }
                      className="h-9 bg-background"
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="co-brand" className="text-xs font-semibold text-foreground">
                      Nama Brand
                    </Label>
                    <Input
                      id="co-brand"
                      value={company.brandName}
                      onChange={(e) =>
                        setCompany({ ...company, brandName: e.target.value })
                      }
                      className="h-9 bg-background"
                    />
                  </div>
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="co-desc" className="text-xs font-semibold text-foreground">
                    Deskripsi
                  </Label>
                  <Textarea
                    id="co-desc"
                    value={company.description}
                    onChange={(e) =>
                      setCompany({ ...company, description: e.target.value })
                    }
                    className="bg-background"
                  />
                </div>

                <div className="grid gap-3.5 sm:grid-cols-3">
                  <div className="grid gap-1.5">
                    <Label htmlFor="co-email" className="text-xs font-semibold text-foreground">
                      Email Organisasi
                    </Label>
                    <Input
                      id="co-email"
                      value={company.email}
                      onChange={(e) =>
                        setCompany({ ...company, email: e.target.value })
                      }
                      className="h-9 bg-background"
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="co-phone" className="text-xs font-semibold text-foreground">
                      No. Telepon Organisasi
                    </Label>
                    <Input
                      id="co-phone"
                      value={company.phone}
                      onChange={(e) =>
                        setCompany({ ...company, phone: e.target.value })
                      }
                      className="h-9 bg-background"
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="co-wa" className="text-xs font-semibold text-foreground">
                      WhatsApp
                    </Label>
                    <Input
                      id="co-wa"
                      value={company.whatsapp}
                      onChange={(e) =>
                        setCompany({ ...company, whatsapp: e.target.value })
                      }
                      className="h-9 bg-background"
                    />
                  </div>
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="co-addr" className="text-xs font-semibold text-foreground">
                    Alamat Kantor
                  </Label>
                  <Input
                    id="co-addr"
                    value={company.address}
                    onChange={(e) =>
                      setCompany({ ...company, address: e.target.value })
                    }
                    className="h-9 bg-background"
                  />
                </div>

                <Button
                  type="submit"
                  className="bg-[#107c61] text-white hover:bg-[#0d6952] border-0"
                >
                  Simpan
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {tab === "platform" && (
          <Card className="overflow-hidden rounded-xl border-border shadow-none">
            <form onSubmit={handleSavePlatform}>
              {!isSuperAdmin && (
                <div className="border-b border-amber-500/25 bg-amber-500/10 px-6 py-2.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                  Hanya role <strong>Admin</strong> yang dapat mengubah Konfigurasi Platform. Mode baca aktif.
                </div>
              )}
              <div className="divide-y divide-border/70">
                {[
                  {
                    key: "commission" as const,
                    label: "Komisi platform",
                    prefix: "Rp",
                  },
                  {
                    key: "cashback" as const,
                    label: "Cashback",
                    prefix: "Rp",
                  },
                  {
                    key: "minDeposit" as const,
                    label: "Batas Minimal Saldo Deposit",
                    prefix: "Rp",
                  },
                  {
                    key: "setupFee" as const,
                    label: "Biaya Setup Registrasi Mitra",
                    prefix: "Rp",
                  },
                ].map((field) => (
                  <div
                    key={field.key}
                    className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                      {field.label}
                      <HelpCircle className="size-3.5 text-muted-foreground" />
                    </span>
                    <div className="flex h-9 w-full items-center overflow-hidden rounded-md border border-input bg-background sm:w-52">
                      <span className="px-2.5 text-[11px] font-medium text-muted-foreground">
                        {field.prefix}
                      </span>
                      <input
                        disabled={!isSuperAdmin}
                        value={platform[field.key]}
                        onChange={(e) =>
                          setPlatform({ ...platform, [field.key]: e.target.value })
                        }
                        className="h-full w-full bg-transparent pr-3 text-xs font-medium text-foreground outline-none disabled:cursor-not-allowed disabled:opacity-60"
                      />
                    </div>
                  </div>
                ))}

                <div className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    Batas Waktu Pembayaran
                    <HelpCircle className="size-3.5 text-muted-foreground" />
                  </span>
                  <div className="flex h-9 w-full items-center overflow-hidden rounded-md border border-input bg-background sm:w-52">
                    <input
                      disabled={!isSuperAdmin}
                      value={platform.paymentTimeoutHours}
                      onChange={(e) =>
                        setPlatform({
                          ...platform,
                          paymentTimeoutHours: e.target.value,
                        })
                      }
                      className="h-full w-full bg-transparent px-3 text-right text-xs font-medium text-foreground outline-none disabled:cursor-not-allowed disabled:opacity-60"
                    />
                    <span className="px-2.5 text-[11px] font-medium text-muted-foreground">
                      Jam
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    Cut-off Cicilan (installment_cutoff_days)
                    <HelpCircle className="size-3.5 text-muted-foreground" />
                  </span>
                  <div className="flex h-9 w-full items-center overflow-hidden rounded-md border border-input bg-background sm:w-52">
                    <input
                      disabled={!isSuperAdmin}
                      type="number"
                      min="1"
                      max="180"
                      value={platform.installmentCutoffDays}
                      onChange={(e) =>
                        setPlatform({
                          ...platform,
                          installmentCutoffDays: e.target.value,
                        })
                      }
                      className="h-full w-full bg-transparent px-3 text-right text-xs font-medium text-foreground outline-none disabled:cursor-not-allowed disabled:opacity-60"
                    />
                    <span className="px-2.5 text-[11px] font-medium text-muted-foreground">
                      Hari
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end border-t border-border bg-muted/30 px-6 py-3.5">
                <Button
                  type="submit"
                  disabled={!isSuperAdmin}
                  className="bg-[#107c61] text-white hover:bg-[#0d6952] border-0"
                >
                  Simpan
                </Button>
              </div>
            </form>
          </Card>
        )}

        {tab === "account" && (
          <div className="space-y-4">
            <Card className="rounded-xl border-border shadow-none">
              <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
                <strong className="text-xs font-semibold text-foreground">
                  Kata Sandi
                </strong>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPasswordOpen(true)}
                >
                  Ubah Kata Sandi
                </Button>
              </CardContent>
            </Card>

            <Card className="rounded-xl border-rose-200 bg-rose-50/70 shadow-none dark:border-rose-900/60 dark:bg-rose-950/25">
              <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div className="space-y-1">
                  <strong className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                    <AlertTriangle className="size-3.5" />
                    Zona Berbahaya
                  </strong>
                  <p className="text-[11px] text-rose-600/80 dark:text-rose-300/80">
                    Tindakan ini akan berdampak permanen terhadap aksesibilitas akun Anda.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (
                      window.confirm(
                        "Untuk keamanan, penonaktifan permanen dilakukan lewat Supabase Dashboard. Keluar dari sesi ini sekarang?",
                      )
                    ) {
                      onSignOut();
                    }
                  }}
                  className="border-rose-200 bg-white text-rose-600 hover:bg-rose-100 hover:text-rose-700 dark:border-rose-800 dark:bg-transparent dark:text-rose-400"
                >
                  Nonaktifkan Akun
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {tab === "appearance" && (
          <Card className="rounded-xl border-border shadow-none">
            <CardContent className="space-y-5 p-6">
              <div className="space-y-3">
                <strong className="block text-xs font-semibold text-foreground">
                  Tema
                </strong>
                <ThemeSelector value={themeMode} onChange={onThemeModeChange} />
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="appearance-font" className="text-xs font-semibold text-foreground">
                  Font
                </Label>
                <Select
                  value={font}
                  onValueChange={(value) => setFont(value as FontOptionId)}
                >
                  <SelectTrigger id="appearance-font" className="h-9 w-full bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FONT_OPTIONS.map((option) => (
                      <SelectItem
                        key={option.id}
                        value={option.id}
                        style={{ fontFamily: option.stack }}
                      >
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[10.5px] text-muted-foreground">
                  Default memakai font sistem MacBook (SF Pro / Apple System). Pilihan font langsung diterapkan ke seluruh halaman.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {tab === "notifications" && (
          <Card className="rounded-xl border-border shadow-none">
            <CardContent className="divide-y divide-border/70 p-0">
              {[
                {
                  key: "newBooking" as const,
                  title: "Pesanan Baru",
                  desc: "Tampilkan pemberitahuan saat ada booking baru masuk.",
                },
                {
                  key: "partnerApplication" as const,
                  title: "Pengajuan Mitra",
                  desc: "Notifikasi ketika ada travel baru mengajukan kemitraan.",
                },
                {
                  key: "cashbackClaim" as const,
                  title: "Klaim Cashback",
                  desc: "Notifikasi pengajuan pencairan cashback jamaah.",
                },
                {
                  key: "customerComplaint" as const,
                  title: "Keluhan Pelanggan",
                  desc: "Notifikasi keluhan baru dari jamaah.",
                },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-4 px-6 py-4"
                >
                  <div className="space-y-0.5">
                    <strong className="text-xs font-semibold text-foreground">
                      {item.title}
                    </strong>
                    <p className="text-[11px] text-muted-foreground">
                      {item.desc}
                    </p>
                  </div>
                  <Switch
                    checked={notifs[item.key]}
                    onCheckedChange={(checked) => updateNotif(item.key, checked)}
                    className="data-[state=checked]:border-[#107c61] data-[state=checked]:bg-[#107c61]"
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      <PasswordDialog
        open={passwordOpen}
        onOpenChange={setPasswordOpen}
        onNotify={onNotify}
      />
    </section>
  );
}
