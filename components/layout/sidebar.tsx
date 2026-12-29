"use client";

import Link from "next/link";
import { ChevronRight, LogOut, MoreVertical, Settings } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { NAVIGATION } from "@/config/navigation";
import { canAccessRoute, ROLE_LABELS } from "@/config/permissions";
import { cn } from "@/lib/utils";
import type { AdminProfile, AdminRole } from "@/types/admin";

type SidebarProps = {
  pathname: string;
  role: AdminRole;
  expanded: string[];
  collapsed: boolean;
  mobileOpen: boolean;
  profile: AdminProfile;
  onToggleGroup: (label: string) => void;
  onMobileOpenChange: (open: boolean) => void;
  onSignOut: () => void;
};

type SidebarBodyProps = Omit<SidebarProps, "mobileOpen"> & {
  onNavigate?: () => void;
};

function isRouteActive(pathname: string, href: string) {
  const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
  return cleanPath === href;
}

function SidebarBody({
  pathname,
  role,
  expanded,
  collapsed,
  profile,
  onToggleGroup,
  onNavigate,
  onSignOut,
}: SidebarBodyProps) {
  const visibleGroups = NAVIGATION.map((group) => {
    if (!group.items.length) {
      if (!group.href || !canAccessRoute(group.href, role)) return null;
      return group;
    }
    const items = group.items
      .map((item) => {
        if (item.children?.length) {
          const children = item.children.filter((child) =>
            canAccessRoute(child.href, role),
          );
          return children.length ? { ...item, children } : null;
        }
        return canAccessRoute(item.href, role) ? item : null;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
    return items.length ? { ...group, items } : null;
  }).filter((group): group is NonNullable<typeof group> => group !== null);

  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "flex h-14 items-center px-4",
          collapsed && "justify-center px-2",
        )}
      >
        <Link href="/" onClick={onNavigate}>
          <BrandLogo collapsed={collapsed} />
        </Link>
      </div>

      <nav
        aria-label="Navigasi utama"
        className="sidebar-scroll flex-1 space-y-1 overflow-y-auto px-2.5 pb-4"
      >
        {visibleGroups.map((group) => {
          const Icon = group.icon;
          const isExpanded = expanded.includes(group.label);
          const hasItems = group.items.length > 0;
          const isGroupSelected = hasItems
            ? group.items.some(
                (item) =>
                  isRouteActive(pathname, item.href) ||
                  item.children?.some((child) =>
                    isRouteActive(pathname, child.href),
                  ),
              )
            : Boolean(group.href && isRouteActive(pathname, group.href));

          if (!hasItems && group.href) {
            return (
              <Link
                key={group.label}
                href={group.href}
                title={collapsed ? group.label : undefined}
                onClick={onNavigate}
                className={cn(
                  "flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[12px] font-medium transition-colors",
                  collapsed && "justify-center px-0",
                  isGroupSelected
                    ? "bg-accent text-accent-foreground font-semibold"
                    : "text-foreground/85 hover:bg-secondary hover:text-foreground",
                )}
              >
                <Icon
                  className={cn(
                    "size-4 shrink-0",
                    isGroupSelected ? "text-primary" : "text-muted-foreground",
                  )}
                />
                {!collapsed && <span className="truncate">{group.label}</span>}
              </Link>
            );
          }

          return (
            <div key={group.label}>
              <button
                type="button"
                title={collapsed ? group.label : undefined}
                onClick={() => onToggleGroup(group.label)}
                className={cn(
                  "flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[12px] font-medium transition-colors cursor-pointer",
                  collapsed && "justify-center px-0",
                  isGroupSelected
                    ? "bg-accent/55 text-accent-foreground font-semibold"
                    : "text-foreground/85 hover:bg-secondary hover:text-foreground",
                )}
              >
                <Icon
                  className={cn(
                    "size-4 shrink-0",
                    isGroupSelected ? "text-primary" : "text-muted-foreground",
                  )}
                />
                {!collapsed && (
                  <>
                    <span className="truncate">{group.label}</span>
                    <ChevronRight
                      className={cn(
                        "ml-auto size-3.5 shrink-0 text-muted-foreground transition-transform duration-150",
                        isExpanded && "rotate-90",
                      )}
                    />
                  </>
                )}
              </button>

              {!collapsed && isExpanded && (
                <div className="mt-1 mb-1.5 ml-4 space-y-0.5 border-l border-border pl-2.5">
                  {group.items.map((item) => {
                    const hasChildren = Boolean(item.children?.length);
                    const isChildGroupExpanded = expanded.includes(item.label);
                    const isChildGroupActive = hasChildren
                      ? item.children!.some((child) =>
                          isRouteActive(pathname, child.href),
                        )
                      : isRouteActive(pathname, item.href);

                    if (hasChildren) {
                      return (
                        <div key={item.label}>
                          <button
                            type="button"
                            onClick={() => onToggleGroup(item.label)}
                            className={cn(
                              "flex h-8 w-full items-center rounded-md px-2.5 text-left text-[11.5px] transition-colors cursor-pointer",
                              isChildGroupActive
                                ? "font-semibold text-primary"
                                : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                            )}
                          >
                            <span className="truncate">{item.label}</span>
                            <ChevronRight
                              className={cn(
                                "ml-auto size-3 shrink-0 text-muted-foreground transition-transform duration-150",
                                isChildGroupExpanded && "rotate-90",
                              )}
                            />
                          </button>

                          {isChildGroupExpanded && (
                            <div className="mt-0.5 mb-1 ml-2.5 space-y-0.5 border-l border-border pl-2">
                              {item.children!.map((child) => {
                                const isActive = isRouteActive(
                                  pathname,
                                  child.href,
                                );
                                return (
                                  <Link
                                    key={child.href}
                                    href={child.href}
                                    onClick={onNavigate}
                                    className={cn(
                                      "flex h-7 w-full items-center rounded-md px-2.5 text-left text-[11px] transition-colors",
                                      isActive
                                        ? "bg-accent font-semibold text-accent-foreground"
                                        : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                                    )}
                                  >
                                    <span className="truncate">
                                      {child.label}
                                    </span>
                                  </Link>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    }

                    const isActive = isRouteActive(pathname, item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onNavigate}
                        className={cn(
                          "flex h-8 w-full items-center rounded-md px-2.5 text-left text-[11.5px] transition-colors",
                          isActive
                            ? "bg-accent font-semibold text-accent-foreground"
                            : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                        )}
                      >
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div
        className={cn(
          "flex items-center gap-2.5 border-t border-sidebar-border p-3",
          collapsed && "justify-center px-2",
        )}
      >
        <UserAvatar
          name={profile.name}
          email={profile.email}
          src={profile.avatarUrl}
          size="md"
        />

        {!collapsed && (
          <>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-[11.5px] font-semibold text-foreground">
                  {profile.name || "Administrator"}
                </p>
              </div>
              <div className="mt-0.5 flex items-center gap-1.5">
                <Badge
                  variant="default"
                  className="rounded px-1.5 py-0 text-[9px] font-semibold"
                >
                  {ROLE_LABELS[role]}
                </Badge>
                <p className="truncate text-[10px] text-muted-foreground">
                  {profile.email || "—"}
                </p>
              </div>
            </div>

            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  aria-label="Menu profil"
                  className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
                >
                  <MoreVertical className="size-3.5" />
                </button>
              </PopoverTrigger>
              <PopoverContent side="top" align="end" className="w-48 p-1.5">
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
          </>
        )}
      </div>
    </div>
  );
}

export function Sidebar({
  mobileOpen,
  onMobileOpenChange,
  collapsed,
  ...rest
}: SidebarProps) {
  return (
    <>
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 border-r border-sidebar-border bg-sidebar transition-all duration-200 md:block",
          collapsed ? "w-16" : "w-[224px]",
        )}
      >
        <SidebarBody
          collapsed={collapsed}
          onMobileOpenChange={onMobileOpenChange}
          {...rest}
        />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <SheetContent
          side="left"
          className="w-[252px] bg-sidebar p-0 md:hidden"
        >
          <SheetTitle className="sr-only">Navigasi Utama</SheetTitle>
          <SidebarBody
            collapsed={false}
            onMobileOpenChange={onMobileOpenChange}
            onNavigate={() => onMobileOpenChange(false)}
            {...rest}
          />
        </SheetContent>
      </Sheet>
    </>
  );
}
