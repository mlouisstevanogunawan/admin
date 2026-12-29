import type { ReactNode } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import type { AdminProfile, AdminRole, Row } from "@/types/admin";

type AdminShellProps = {
  pathname: string;
  role: AdminRole;
  expanded: string[];
  collapsed: boolean;
  mobileOpen: boolean;
  dark: boolean;
  globalSearch: string;
  profile: AdminProfile;
  recentBookings: Row[];
  onToggleGroup: (label: string) => void;
  onToggleCollapse: () => void;
  onMobileOpenChange: (open: boolean) => void;
  onGlobalSearchChange: (value: string) => void;
  onToggleTheme: () => void;
  onSignOut: () => void;
  children: ReactNode;
};

export function AdminShell({
  pathname,
  role,
  expanded,
  collapsed,
  mobileOpen,
  dark,
  globalSearch,
  profile,
  recentBookings,
  onToggleGroup,
  onToggleCollapse,
  onMobileOpenChange,
  onGlobalSearchChange,
  onToggleTheme,
  onSignOut,
  children,
}: AdminShellProps) {
  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-background text-foreground">
      <Sidebar
        pathname={pathname}
        role={role}
        expanded={expanded}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        profile={profile}
        onToggleGroup={onToggleGroup}
        onMobileOpenChange={onMobileOpenChange}
        onSignOut={onSignOut}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          role={role}
          dark={dark}
          globalSearch={globalSearch}
          profile={profile}
          recentBookings={recentBookings}
          onGlobalSearchChange={onGlobalSearchChange}
          onToggleCollapse={onToggleCollapse}
          onOpenMobile={() => onMobileOpenChange(true)}
          onToggleTheme={onToggleTheme}
          onSignOut={onSignOut}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-3 sm:p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
