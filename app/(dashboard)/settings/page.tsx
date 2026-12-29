"use client";

import { useAdmin } from "@/components/providers/admin-provider";
import { SettingsView } from "@/components/settings/settings-view";

export default function SettingsPage() {
  const {
    role,
    themeMode,
    profile,
    setThemeMode,
    updateProfileLocal,
    signOut,
    notify,
  } = useAdmin();

  return (
    <SettingsView
      themeMode={themeMode}
      profile={profile}
      isSuperAdmin={role === "admin"}
      onThemeModeChange={setThemeMode}
      onProfileChange={updateProfileLocal}
      onSignOut={() => void signOut()}
      onNotify={notify}
    />
  );
}
