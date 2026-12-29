"use client";

import { useCallback, useEffect, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { REALTIME_TABLES, TABLE_BY_SECTION } from "@/config/navigation";
import { getErrorMessage } from "@/lib/format";
import { mapDbRow } from "@/lib/records";
import { getSupabaseClient } from "@/lib/supabase";
import type { DbRow, RealtimeStatus, Row } from "@/types/admin";

export function useAdminData(activeSection: string, isAdmin: boolean) {
  const [rowsBySection, setRowsBySection] = useState<Record<string, Row[]>>({});
  const [bookings, setBookings] = useState<Row[]>([]);
  const [packagesCount, setPackagesCount] = useState(0);
  const [packageCountsByTravel, setPackageCountsByTravel] = useState<
    Record<string, number>
  >({});
  const [packageCountsByCategory, setPackageCountsByCategory] = useState<
    Record<string, number>
  >({});
  const [travelsCount, setTravelsCount] = useState(0);
  const [payments, setPayments] = useState<Row[]>([]);
  const [bankAccounts, setBankAccounts] = useState<Row[]>([]);
  const [cashbackTotal, setCashbackTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [realtimeError, setRealtimeError] = useState("");
  const [realtimeStatus, setRealtimeStatus] =
    useState<RealtimeStatus>("connecting");

  const refreshBookings = useCallback(async () => {
    const client = getSupabaseClient();
    if (!client) return;
    const { data, error: queryError } = await client
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    if (queryError) throw queryError;
    setBookings((data ?? []).map((item) => mapDbRow(item as DbRow, "bookings")));
  }, []);

  const refreshDashboard = useCallback(async () => {
    const client = getSupabaseClient();
    if (!client) return;
    const [
      packageResult,
      travelResult,
      paymentResult,
      bankResult,
      cashbackResult,
    ] = await Promise.all([
      client
        .from("packages")
        .select("id, cashback, travel_name, agency, category, type", { count: "exact" })
        .limit(500),
      client.from("travels").select("id", { count: "exact", head: true }),
      client
        .from("payments")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500),
      client
        .from("admin_records")
        .select("*")
        .eq("module", "Rekening")
        .order("created_at", { ascending: false })
        .limit(50),
      client
        .from("admin_records")
        .select("amount")
        .eq("module", "Klaim Cashback")
        .limit(500),
    ]);
    if (packageResult.error) throw packageResult.error;
    if (travelResult.error) throw travelResult.error;
    if (paymentResult.error) throw paymentResult.error;
    if (bankResult.error) throw bankResult.error;
    if (cashbackResult.error) throw cashbackResult.error;

    setPackagesCount(packageResult.count ?? 0);
    const countsMap: Record<string, number> = {};
    const categoryMap: Record<string, number> = {};
    for (const pkg of packageResult.data ?? []) {
      const p = pkg as {
        travel_name?: string | null;
        agency?: string | null;
        category?: string | null;
        type?: string | null;
      };
      const key = String(p.travel_name || p.agency || "").trim().toLowerCase();
      if (key) countsMap[key] = (countsMap[key] ?? 0) + 1;

      const catKey = String(p.category || "").trim().toLowerCase();
      const typeKey = String(p.type || "").trim().toLowerCase();
      if (catKey) categoryMap[catKey] = (categoryMap[catKey] ?? 0) + 1;
      if (typeKey && typeKey !== catKey) {
        categoryMap[typeKey] = (categoryMap[typeKey] ?? 0) + 1;
      }
    }
    setPackageCountsByTravel(countsMap);
    setPackageCountsByCategory(categoryMap);
    setTravelsCount(travelResult.count ?? 0);
    setPayments(
      (paymentResult.data ?? []).map((item) =>
        mapDbRow(item as DbRow, "payments"),
      ),
    );
    setBankAccounts(
      (bankResult.data ?? []).map((item) =>
        mapDbRow(item as DbRow, "admin_records"),
      ),
    );
    const claimsSum = (cashbackResult.data ?? []).reduce(
      (sum, row) => sum + Number((row as { amount?: number }).amount ?? 0),
      0,
    );
    const packageCashbackSum = (packageResult.data ?? []).reduce(
      (sum, row) => sum + Number((row as { cashback?: number }).cashback ?? 0),
      0,
    );
    setCashbackTotal(claimsSum || packageCashbackSum);
  }, []);

  const refreshSection = useCallback(async (section: string) => {
    const client = getSupabaseClient();
    const table = TABLE_BY_SECTION[section];
    if (!client || !table) return;
    let query = client
      .from(table)
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    if (table === "admin_records") query = query.eq("module", section);
    const { data, error: queryError } = await query;
    if (queryError) throw queryError;
    setRowsBySection((current) => ({
      ...current,
      [section]: (data ?? []).map((item) => mapDbRow(item as DbRow, table)),
    }));
  }, []);

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client || !isAdmin) {
      setRealtimeStatus("connecting");
      return;
    }

    let cancelled = false;
    let refreshTimer: number | undefined;
    let reconnectTimer: number | undefined;
    let retryAttempt = 0;
    let channel: RealtimeChannel | null = null;

    setLoading(true);
    setError("");
    setRealtimeError("");
    setRealtimeStatus("connecting");

    const run = async () => {
      try {
        await Promise.all([
          refreshBookings(),
          refreshDashboard(),
          TABLE_BY_SECTION[activeSection]
            ? refreshSection(activeSection)
            : Promise.resolve(),
        ]);
        if (!cancelled) setError("");
      } catch (queryError) {
        if (!cancelled) {
          setError(getErrorMessage(queryError, "Gagal memuat data Supabase."));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    const scheduleRefresh = () => {
      if (cancelled) return;
      if (refreshTimer !== undefined) window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        refreshTimer = undefined;
        void run();
      }, 100);
    };

    void run();

    const subscribeToChanges = () => {
      if (cancelled) return;
      const nextChannel = client.channel(
        `admin-live-data-${crypto.randomUUID()}`,
      );
      channel = nextChannel;

      for (const table of REALTIME_TABLES) {
        nextChannel.on(
          "postgres_changes",
          { event: "*", schema: "public", table },
          scheduleRefresh,
        );
      }

      nextChannel.subscribe((status, subscriptionError) => {
        if (cancelled || channel !== nextChannel) return;
        if (status === "SUBSCRIBED") {
          retryAttempt = 0;
          if (reconnectTimer !== undefined) window.clearTimeout(reconnectTimer);
          reconnectTimer = undefined;
          setRealtimeStatus("connected");
          setRealtimeError("");
          scheduleRefresh();
        } else if (
          status === "CHANNEL_ERROR" ||
          status === "TIMED_OUT" ||
          status === "CLOSED"
        ) {
          setRealtimeStatus("error");
          setRealtimeError(
            `Koneksi Realtime ${status.toLowerCase()}: ${subscriptionError?.message ?? "akan dicoba sambungkan kembali."}`,
          );
          if (reconnectTimer === undefined) {
            const delay = Math.min(1000 * 2 ** retryAttempt, 30000);
            retryAttempt = Math.min(retryAttempt + 1, 5);
            reconnectTimer = window.setTimeout(() => {
              reconnectTimer = undefined;
              const previousChannel = channel;
              channel = null;
              if (previousChannel) void client.removeChannel(previousChannel);
              subscribeToChanges();
            }, delay);
          }
        }
      });
    };

    subscribeToChanges();

    return () => {
      cancelled = true;
      if (refreshTimer !== undefined) window.clearTimeout(refreshTimer);
      if (reconnectTimer !== undefined) window.clearTimeout(reconnectTimer);
      if (channel) void client.removeChannel(channel);
      channel = null;
    };
  }, [activeSection, isAdmin, refreshBookings, refreshDashboard, refreshSection]);

  return {
    rowsBySection,
    bookings,
    packagesCount,
    packageCountsByTravel,
    packageCountsByCategory,
    travelsCount,
    payments,
    bankAccounts,
    cashbackTotal,
    loading,
    error,
    realtimeError,
    realtimeStatus,
    refreshBookings,
    refreshDashboard,
    refreshSection,
  };
}
