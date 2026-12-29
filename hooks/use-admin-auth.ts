"use client";

import { useEffect, useState } from "react";
import { resolveAdminRole } from "@/config/permissions";
import { getSupabaseClient } from "@/lib/supabase";
import type { AdminProfile, AdminRole } from "@/types/admin";

export function useAdminAuth() {
  const [configured, setConfigured] = useState(true);
  const [authLoading, setAuthLoading] = useState(true);
  const [role, setRole] = useState<AdminRole | null>(null);
  const [profile, setProfile] = useState<AdminProfile>({ name: "", email: "" });
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    const client = getSupabaseClient();
    setConfigured(Boolean(client));
    if (!client) {
      setAuthLoading(false);
      return;
    }

    let activeSession = true;

    const applySession = (
      user:
        | {
            app_metadata?: Record<string, unknown>;
            user_metadata?: Record<string, unknown>;
            email?: string;
          }
        | undefined,
    ) => {
      const nextRole = resolveAdminRole(user?.app_metadata);
      const email = user?.email ?? "";
      const storageKey = email ? `umrahqu-admin-avatar-${email}` : "";
      let localAvatar = "";
      if (storageKey) {
        try {
          localAvatar = window.localStorage.getItem(storageKey) ?? "";
        } catch {
          localAvatar = "";
        }
      }
      setRole(nextRole);
      setProfile({
        name: String(user?.user_metadata?.name ?? ""),
        email,
        phone: String(user?.user_metadata?.phone ?? ""),
        avatarUrl: localAvatar || String(user?.user_metadata?.avatar_url ?? ""),
        role: nextRole ?? undefined,
      });
      setAuthLoading(false);
    };

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      if (!activeSession) return;
      applySession(session?.user);
    });

    void client.auth.getSession().then(({ data, error: sessionError }) => {
      if (!activeSession) return;
      if (sessionError) {
        setAuthError(`Gagal memeriksa sesi: ${sessionError.message}`);
      }
      applySession(data.session?.user);
    });

    return () => {
      activeSession = false;
      subscription.unsubscribe();
    };
  }, []);

  async function signOut(): Promise<string | null> {
    const client = getSupabaseClient();
    if (!client) return null;
    const { error } = await client.auth.signOut();
    return error ? error.message : null;
  }

  function updateProfileLocal(patch: Partial<AdminProfile>) {
    setProfile((current) => ({ ...current, ...patch }));
  }

  return {
    configured,
    authLoading,
    role,
    isAdmin: role !== null,
    profile,
    authError,
    signOut,
    updateProfileLocal,
  };
}
