"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bell,
  LogOut,
  Menu,
  Moon,
  PanelLeft,
  Search,
  Settings,
  Sun,
} from "lucide-react";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ALL_MENU_ITEMS } from "@/config/navigation";
import { canAccessRoute, ROLE_LABELS } from "@/config/permissions";
import { formatMoney } from "@/lib/format";
import type { AdminProfile, AdminRole, Row } from "@/types/admin";

type TopbarProps = {
  role: AdminRole;
  dark: boolean;
  globalSearch: string;
  profile: AdminProfile;
  recentBookings: Row[];
  onGlobalSearchChange: (value: string) => void;
  onToggleCollapse: () => void;
  onOpenMobile: () => void;
  onToggleTheme: () => void;
  onSignOut: () => void;
};

export function Topbar({
  role,
  dark,
  globalSearch,
  profile,
  recentBookings,
  onGlobalSearchChange,
  onToggleCollapse,
  onOpenMobile,
  onToggleTheme,
  onSignOut,
}: TopbarProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const accessibleItems = ALL_MENU_ITEMS.filter((item) =>
    canAccessRoute(item.href, role),
  );
  const matches = globalSearch.trim()
    ? accessibleItems
        .filter(
          (item) =>
            item.label
              .toLowerCase()
              .includes(globalSearch.trim().toLowerCase()) ||
            item.key.toLowerCase().includes(globalSearch.trim().toLowerCase()),
        )
        .slice(0, 7)
    : [];

  const notifications = recentBookings.slice(0, 4);

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border bg-background/95 px-3 backdrop-blur-xs sm:gap-3 sm:px-4 md:px-6">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Buka menu"
        className="shrink-0 md:hidden"
        onClick={onOpenMobile}
      >
        <Menu className="size-4" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        aria-label="Perkecil navigasi"
        className="hidden shrink-0 md:inline-flex"
        onClick={onToggleCollapse}
      >
        <PanelLeft className="size-4" />
      </Button>

      <div className="relative min-w-0 flex-1 max-w-[280px]">
        <label className="flex h-9 items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 text-muted-foreground transition-colors focus-within:border-primary focus-within:bg-background">
          <Search className="size-3.5 shrink-0" />
          <input
            ref={inputRef}
            value={globalSearch}
            onChange={(event) => onGlobalSearchChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && matches.length > 0) {
                router.push(matches[0].href);
                onGlobalSearchChange("");
              }
            }}
            placeholder="Cari..."
            className="w-full min-w-0 bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-none"
          />
          <kbd className="hidden shrink-0 rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline-block">
            Ctrl + k
          </kbd>
        </label>

        {globalSearch.trim() && (
          <div className="absolute top-[calc(100%+6px)] left-0 z-40 w-full min-w-[240px] rounded-lg border border-border bg-popover p-1 shadow-lg">
            {matches.length > 0 ? (
              matches.map((item) => (
                <button
                  key={`${item.href}-${item.label}`}
                  type="button"
                  onClick={() => {
                    router.push(item.href);
                    onGlobalSearchChange("");
                  }}
                  className="flex h-8 w-full items-center rounded-md px-2.5 text-left text-xs text-popover-foreground hover:bg-accent hover:text-accent-foreground cursor-pointer"
                >
                  {item.label}
                </button>
              ))
            ) : (
              <p className="px-2.5 py-2 text-xs text-muted-foreground">
                Menu tidak ditemukan.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifikasi"
              className="relative"
            >
              <Bell className="size-4" />
              {notifications.length > 0 && (
                <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-rose-500 ring-2 ring-background" />
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 p-0">
            <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
              <strong className="text-xs font-semibold">
                Notifikasi Pesanan
              </strong>
              <span className="text-[10px] font-medium text-primary">
                {notifications.length} terbaru
              </span>
            </div>
            <div className="divide-y divide-border/70">
              {notifications.length > 0 ? (
                notifications.map((booking) => (
                  <div key={booking.id} className="grid gap-0.5 px-3.5 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[11.5px] font-semibold text-foreground">
                        {booking.code}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {booking.date}
                      </span>
                    </div>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {booking.name} · {formatMoney(booking.amount)}
                    </p>
                  </div>
                ))
              ) : (
                <p className="px-3.5 py-6 text-center text-xs text-muted-foreground">
                  Belum ada pesanan terbaru.
                </p>
              )}
            </div>
            <Link
              href="/notifications"
              className="flex h-9 w-full items-center justify-center gap-1.5 border-t border-border text-[11px] font-medium text-primary hover:bg-secondary"
            >
              Lihat semua notifikasi
              <ArrowRight className="size-3.5" />
            </Link>
          </PopoverContent>
        </Popover>

        <Button
          variant="ghost"
          size="icon"
          aria-label="Ganti tema"
          onClick={onToggleTheme}
        >
          {dark ? <Moon className="size-4" /> : <Sun className="size-4" />}
        </Button>

        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label="Akun admin"
              className="ml-0.5 shrink-0 rounded-full transition-shadow hover:ring-2 hover:ring-primary/30 cursor-pointer"
            >
              <UserAvatar
                name={profile.name}
                email={profile.email}
                src={profile.avatarUrl}
                size="md"
              />
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-56 p-1.5">
            <div className="mb-1 border-b border-border px-2.5 py-2">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-xs font-semibold text-foreground">
                  {profile.name || "Administrator"}
                </p>
                <Badge variant="default" className="rounded px-1.5 py-0 text-[9px]">
                  {ROLE_LABELS[role]}
                </Badge>
              </div>
              <p className="mt-0.5 truncate text-[10.5px] text-muted-foreground">
                {profile.email || "—"}
              </p>
            </div>
            <Link
              href="/settings"
              className="flex h-8 w-full items-center gap-2 rounded-md px-2.5 text-left text-xs text-foreground hover:bg-secondary"
            >
              <Settings className="size-3.5 text-muted-foreground" />
              Pengaturan
            </Link>
            <button
              type="button"
              onClick={onSignOut}
              className="flex h-8 w-full items-center gap-2 rounded-md px-2.5 text-left text-xs text-destructive hover:bg-destructive/10 cursor-pointer"
            >
              <LogOut className="size-3.5" />
              Keluar
            </button>
          </PopoverContent>
        </Popover>
      </div>
    </header>
  );
}
