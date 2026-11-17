"use client";

import {
  Activity, ArrowDownToLine, ArrowRight, ArrowUpRight, Building2, Check,
  ChevronDown, ChevronLeft, ChevronRight, CircleHelp, CreditCard, Eye,
  FileText, Filter, Headphones, LayoutDashboard, LogOut, Menu, Moon,
  Package, Plus, Search, Settings, Shield, Sun, Wallet, X,
} from "lucide-react";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import type { RealtimeChannel, SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase";

type Row = {
  id: string;
  name: string;
  detail: string;
  status: string;
  value: string;
  date: string;
  category: string;
  code: string;
  travel: string;
  amount: number;
  createdAt: string;
  packageDetails?: PackageDetails;
};
type PackageDetails = {
  duration: number;
  departure: string;
  city: string;
  airline: string;
  hotelMakkah: string;
  hotelMadinah: string;
  stars: number;
  quota: number;
  seats: number;
  type: string;
  image: string;
  description: string;
};
type DbRow = Record<string, string | number | boolean | null>;
type Column = { key: Exclude<keyof Row, "packageDetails">; label: string };

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard, items: [] },
  { label: "Pesanan", icon: FileText, items: ["Dashboard Pesanan", "Daftar Pesanan"] },
  { label: "Keuangan", icon: Wallet, items: ["Dashboard Keuangan", "Transaksi", "Invoice", "Rekening", "Saldo Travel", "Klaim Cashback"] },
  { label: "Kemitraan", icon: Building2, items: ["Pengajuan Travel", "Mitra Travel", "Dokumen Legalitas", "Kelola Custom Domain", "Kelola Website Travel"] },
  { label: "Master Data", icon: Package, items: ["Paket Umrah", "Kategori", "Hotel", "Maskapai"] },
  { label: "Dukungan", icon: Headphones, items: ["Keluhan Pelanggan", "Ulasan Pengguna", "FAQ"] },
  { label: "Administrator", icon: Shield, items: ["Pengguna", "Log Aktivitas"] },
  { label: "Analitik", icon: Activity, items: [] },
  { label: "Pengaturan", icon: Settings, items: [] },
];

const tableBySection: Record<string, string> = {
  "Dashboard Pesanan": "bookings", "Daftar Pesanan": "bookings",
  "Dashboard Keuangan": "payments", Transaksi: "payments", Invoice: "payments",
  Rekening: "admin_records", "Saldo Travel": "admin_records", "Klaim Cashback": "admin_records",
  "Pengajuan Travel": "admin_records", "Mitra Travel": "travels",
  "Dokumen Legalitas": "admin_records", "Kelola Custom Domain": "admin_records",
  "Kelola Website Travel": "admin_records", "Paket Umrah": "packages",
  Kategori: "admin_records", Hotel: "admin_records", Maskapai: "admin_records",
  "Keluhan Pelanggan": "admin_records", "Ulasan Pengguna": "admin_records",
  FAQ: "faqs", Pengguna: "admin_records", "Log Aktivitas": "admin_records",
};

const dashboardRows: Column[] = [
  { key: "code", label: "ID Pesanan" }, { key: "detail", label: "Paket & Travel" },
  { key: "value", label: "Nominal" }, { key: "category", label: "Pembayaran" },
  { key: "status", label: "Status" }, { key: "travel", label: "Travel" },
  { key: "date", label: "Tgl. Pesan" },
];
const columnsBySection: Record<string, Column[]> = {
  "Daftar Pesanan": dashboardRows,
  Transaksi: [{ key: "code", label: "No. Invoice" }, { key: "detail", label: "Deskripsi" }, { key: "travel", label: "Channel" }, { key: "value", label: "Nominal" }, { key: "date", label: "Tanggal" }, { key: "status", label: "Status" }],
  Invoice: [{ key: "code", label: "No. Invoice" }, { key: "name", label: "Nama" }, { key: "detail", label: "Deskripsi" }, { key: "value", label: "Nominal" }, { key: "date", label: "Tanggal" }, { key: "status", label: "Status" }],
  "Mitra Travel": [{ key: "name", label: "Travel" }, { key: "detail", label: "Kota" }, { key: "travel", label: "Email" }, { key: "status", label: "Status" }, { key: "date", label: "Terdaftar" }],
  "Paket Umrah": [{ key: "name", label: "Paket" }, { key: "detail", label: "Travel" }, { key: "value", label: "Harga" }, { key: "category", label: "Kategori" }, { key: "status", label: "Status" }],
  FAQ: [{ key: "name", label: "Pertanyaan" }, { key: "detail", label: "Jawaban" }, { key: "category", label: "Kategori" }, { key: "status", label: "Status" }, { key: "date", label: "Tanggal" }],
};

const money = (value: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
const dateLabel = (value: unknown) => value ? new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(String(value))) : "—";
const text = (value: unknown, fallback = "—") => value == null || value === "" ? fallback : String(value);

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null && "message" in error && typeof error.message === "string") {
    return error.message;
  }
  return fallback;
}

function mapDbRow(item: DbRow, table: string): Row {
  const createdAt = text(item.created_at, "");
  const amount = Number(item.amount ?? item.price ?? 0);
  if (table === "bookings") return {
    id: text(item.id), name: text(item.pilgrim_name ?? item.customer_name ?? item.name), detail: text(item.package_name ?? item.package_title ?? item.package),
    status: text(item.status), value: money(amount), date: dateLabel(createdAt),
    category: text(item.payment_status ?? item.payment_state), code: text(item.booking_code ?? item.booking_number ?? item.id),
    travel: text(item.travel_name ?? item.travel ?? item.source), amount,
    createdAt: createdAt || "",
  };
  if (table === "packages") return {
    id: text(item.id), name: text(item.name), detail: text(item.travel_name || item.agency),
    status: text(item.status), value: money(amount), date: dateLabel(createdAt),
    category: text(item.category), code: text(item.id), travel: text(item.travel_name || item.agency), amount,
    createdAt: createdAt || "",
    packageDetails: {
      duration: Number(item.duration ?? 0),
      departure: text(item.departure, ""),
      city: text(item.city, ""),
      airline: text(item.airline, ""),
      hotelMakkah: text(item.hotel_makkah, ""),
      hotelMadinah: text(item.hotel_madinah, ""),
      stars: Number(item.stars ?? 1),
      quota: Number(item.quota ?? 0),
      seats: Number(item.seats ?? 0),
      type: text(item.type, text(item.category, "Umrah")),
      image: text(item.image, ""),
      description: text(item.description, ""),
    },
  };
  if (table === "travels") return {
    id: text(item.id), name: text(item.name), detail: text(item.city),
    status: text(item.status), value: "—", date: dateLabel(createdAt),
    category: "—", code: text(item.id), travel: text(item.email), amount: 0,
    createdAt: createdAt || "",
  };
  if (table === "payments") return {
    id: text(item.id), name: text(item.invoice_number), detail: text(item.description),
    status: text(item.status), value: money(amount), date: dateLabel(createdAt),
    category: text(item.status), code: text(item.invoice_number), travel: "—", amount,
    createdAt: createdAt || "",
  };
  if (table === "faqs") return {
    id: text(item.id), name: text(item.question), detail: text(item.answer),
    status: item.is_published ? "Dipublikasikan" : "Draft", value: text(item.category),
    date: dateLabel(createdAt), category: text(item.category), code: text(item.id),
    travel: "—", amount: 0,
    createdAt: createdAt || "",
  };
  return {
    id: text(item.id), name: text(item.name), detail: text(item.detail),
    status: text(item.status), value: amount ? money(amount) : text(item.value),
    date: dateLabel(createdAt), category: text(item.category),
    code: text(item.code, text(item.id)), travel: text(item.travel), amount,
    createdAt: createdAt || "",
  };
}

async function writeRecord(client: SupabaseClient, table: string, section: string, rowId: string | null, name: string, detail: string, amount: number, status: string, packageDetails?: PackageDetails) {
  const isEdit = rowId !== null;
  const id = rowId ?? "";
  if (table === "bookings") {
    const payload = { pilgrim_name: name, package_name: detail, amount, status };
    return isEdit
      ? client.from("bookings").update(payload).eq("id", id)
      : client.from("bookings").insert({ id: crypto.randomUUID(), ...payload, booking_code: `MP-${crypto.randomUUID().slice(0, 12).toUpperCase()}`, payment_status: "Belum Bayar", source: "Dashboard" });
  }
  if (table === "packages") {
    if (!packageDetails) throw new Error("Lengkapi detail paket terlebih dahulu.");
    const payload = {
      name, travel_name: detail, agency: detail, price: amount, status,
      category: packageDetails.type, duration: packageDetails.duration,
      departure: packageDetails.departure, city: packageDetails.city,
      airline: packageDetails.airline, hotel_makkah: packageDetails.hotelMakkah,
      hotel_madinah: packageDetails.hotelMadinah, stars: packageDetails.stars,
      quota: packageDetails.quota, seats: packageDetails.seats, type: packageDetails.type,
      image: packageDetails.image, description: packageDetails.description,
    };
    return isEdit ? client.from("packages").update(payload).eq("id", id) : client.from("packages").insert(payload);
  }
  if (table === "travels") {
    const payload = { name, city: detail, status };
    return isEdit ? client.from("travels").update(payload).eq("id", id) : client.from("travels").insert(payload);
  }
  if (table === "payments") {
    const payload = { invoice_number: name, description: detail, amount, status };
    return isEdit ? client.from("payments").update(payload).eq("id", id) : client.from("payments").insert(payload);
  }
  if (table === "faqs") {
    const payload = { question: name, answer: detail, category: "Umum", is_published: status === "Dipublikasikan" };
    return isEdit ? client.from("faqs").update(payload).eq("id", id) : client.from("faqs").insert(payload);
  }
  const payload = { module: section, name, detail, amount, status, category: "Umum", travel: "" };
  return isEdit
    ? client.from("admin_records").update(payload).eq("id", id)
    : client.from("admin_records").insert(payload);
}

function statusClass(value: string) {
  const normalized = value.toLowerCase();
  if (normalized.includes("batal") || normalized.includes("tolak") || normalized.includes("gagal")) return "status status-red";
  if (normalized.includes("tunggu") || normalized.includes("proses") || normalized.includes("draft")) return "status status-amber";
  if (normalized.includes("konfirmasi")) return "status status-blue";
  return "status status-green";
}

export default function Home() {
  const [active, setActive] = useState("Dashboard");
  const [expanded, setExpanded] = useState(["Pesanan", "Keuangan", "Kemitraan", "Master Data", "Dukungan", "Administrator"]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [dark, setDark] = useState(true);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [profile, setProfile] = useState({ name: "", email: "" });
  const [rowsBySection, setRowsBySection] = useState<Record<string, Row[]>>({});
  const [bookings, setBookings] = useState<Row[]>([]);
  const [packagesCount, setPackagesCount] = useState(0);
  const [travelsCount, setTravelsCount] = useState(0);
  const [payments, setPayments] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [realtimeError, setRealtimeError] = useState("");
  const [realtimeStatus, setRealtimeStatus] = useState<"connecting" | "connected" | "error">("connecting");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua Status");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  const [editRow, setEditRow] = useState<Row | null>(null);
  const [detailRow, setDetailRow] = useState<Row | null>(null);
  const [toast, setToast] = useState("");
  const [globalSearch, setGlobalSearch] = useState("");

  useEffect(() => {
    const client = getSupabaseClient();
    setConfigured(Boolean(client));
    if (!client) { setAuthLoading(false); return; }
    let activeSession = true;
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      if (!activeSession) return;
      setIsAdmin(session?.user.app_metadata?.role === "admin" || session?.user.user_metadata?.role === "admin");
      setProfile({ name: String(session?.user.user_metadata.name ?? ""), email: session?.user.email ?? "" });
      setAuthLoading(false);
    });
    void client.auth.getSession().then(({ data, error: sessionError }) => {
      if (!activeSession) return;
      if (sessionError) setError(`Gagal memeriksa sesi: ${sessionError.message}`);
      setIsAdmin(data.session?.user.app_metadata?.role === "admin" || data.session?.user.user_metadata?.role === "admin");
      setProfile({ name: String(data.session?.user.user_metadata.name ?? ""), email: data.session?.user.email ?? "" });
      setAuthLoading(false);
    });
    return () => { activeSession = false; subscription.unsubscribe(); };
  }, []);

  const refreshBookings = useCallback(async () => {
    const client = getSupabaseClient();
    if (!client) return;
    const { data, error: queryError } = await client.from("bookings").select("*").order("created_at", { ascending: false }).limit(500);
    if (queryError) throw queryError;
    setBookings((data ?? []).map((item) => mapDbRow(item as DbRow, "bookings")));
  }, []);

  const refreshDashboard = useCallback(async () => {
    const client = getSupabaseClient();
    if (!client) return;
    const [packageResult, travelResult, paymentResult] = await Promise.all([
      client.from("packages").select("id", { count: "exact", head: true }),
      client.from("travels").select("id", { count: "exact", head: true }),
      client.from("payments").select("*").order("created_at", { ascending: false }).limit(500),
    ]);
    if (packageResult.error) throw packageResult.error;
    if (travelResult.error) throw travelResult.error;
    if (paymentResult.error) throw paymentResult.error;
    setPackagesCount(packageResult.count ?? 0);
    setTravelsCount(travelResult.count ?? 0);
    setPayments((paymentResult.data ?? []).map((item) => mapDbRow(item as DbRow, "payments")));
  }, []);

  const refreshSection = useCallback(async (section: string) => {
    const client = getSupabaseClient();
    const table = tableBySection[section];
    if (!client || !table) return;
    let query = client.from(table).select("*").order("created_at", { ascending: false }).limit(500);
    if (table === "admin_records") query = query.eq("module", section);
    const { data, error: queryError } = await query;
    if (queryError) throw queryError;
    setRowsBySection((current) => ({ ...current, [section]: (data ?? []).map((item) => mapDbRow(item as DbRow, table)) }));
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
        await Promise.all([refreshBookings(), refreshDashboard(), tableBySection[active] ? refreshSection(active) : Promise.resolve()]);
        if (!cancelled) setError("");
      } catch (queryError) {
        if (!cancelled) setError(getErrorMessage(queryError, "Gagal memuat data Supabase."));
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
      const realtimeTables = ["bookings", "packages", "travels", "payments", "faqs", "admin_records"];
      const nextChannel = client.channel(`admin-live-data-${crypto.randomUUID()}`);
      channel = nextChannel;
      for (const table of realtimeTables) {
        nextChannel.on("postgres_changes", { event: "*", schema: "public", table }, scheduleRefresh);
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
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
          setRealtimeStatus("error");
          setRealtimeError(`Koneksi Realtime ${status.toLowerCase()}: ${subscriptionError?.message ?? "akan dicoba sambungkan kembali."}`);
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
  }, [active, isAdmin, refreshBookings, refreshDashboard, refreshSection]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 4000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const rows = active === "Daftar Pesanan" || active === "Dashboard Pesanan"
    ? bookings
    : rowsBySection[active] ?? [];
  const filteredRows = useMemo(() => rows.filter((row) =>
    (filterStatus === "Semua Status" || row.status === filterStatus)
    && (!search.trim() || Object.entries(row).some(([key, value]) => key !== "packageDetails" && String(value).toLowerCase().includes(search.trim().toLowerCase()))),
  ), [rows, filterStatus, search]);
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const pagedRows = filteredRows.slice((page - 1) * pageSize, page * pageSize);
  const columns = columnsBySection[active] ?? [
    { key: "name", label: "Nama" }, { key: "detail", label: "Detail" },
    { key: "category", label: "Kategori" }, { key: "status", label: "Status" },
    { key: "value", label: "Nominal" }, { key: "date", label: "Tanggal" },
  ];
  const revenue = bookings.reduce((sum, item) => sum + item.amount, 0);
  const paidCount = bookings.filter((item) => /lunas|terbayar/i.test(item.category)).length;
  const recent = bookings.slice(0, 5);
  const now = new Date();
  const chartPoints = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(now);
    day.setDate(now.getDate() - (6 - index));
    const dailyBookings = bookings.filter((item) => {
      const sourceDate = new Date(item.createdAt);
      return sourceDate.toDateString() === day.toDateString();
    });
    return { label: new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short" }).format(day), amount: dailyBookings.reduce((sum, item) => sum + item.amount, 0), count: dailyBookings.length };
  });
  const maximumAmount = Math.max(1, ...chartPoints.map((point) => point.amount));
  const realtimeLabel = realtimeStatus === "connected"
    ? "Realtime aktif"
    : realtimeStatus === "error"
      ? "Menghubungkan ulang Realtime..."
      : "Menghubungkan Realtime...";

  function selectSection(section: string) {
    setActive(section);
    setSearch("");
    setFilterStatus("Semua Status");
    setPage(1);
    setMobileOpen(false);
  }

  async function saveRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const client = getSupabaseClient();
    const table = tableBySection[active];
    if (!client || !isAdmin || !table) {
      setToast("Supabase admin belum terhubung.");
      return;
    }
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const detail = String(formData.get("detail") ?? "").trim();
    const amount = Number(formData.get("amount") ?? 0);
    const status = String(formData.get("status") ?? "Aktif");
    const packageDetails: PackageDetails | undefined = table === "packages" ? {
      duration: Number(formData.get("duration")),
      departure: String(formData.get("departure") ?? "").trim(),
      city: String(formData.get("city") ?? "").trim(),
      airline: String(formData.get("airline") ?? "").trim(),
      hotelMakkah: String(formData.get("hotel_makkah") ?? "").trim(),
      hotelMadinah: String(formData.get("hotel_madinah") ?? "").trim(),
      stars: Number(formData.get("stars")),
      quota: Number(formData.get("quota")),
      seats: Number(formData.get("seats")),
      type: String(formData.get("type") ?? "").trim(),
      image: String(formData.get("image") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
    } : undefined;
    if (!name || !detail || !Number.isFinite(amount) || amount < 0) {
      setToast("Isi nama, detail, dan nominal yang valid.");
      return;
    }
    if (packageDetails && (
      !Number.isInteger(packageDetails.duration) || packageDetails.duration < 1
      || !Number.isInteger(packageDetails.stars) || packageDetails.stars < 1 || packageDetails.stars > 5
      || !Number.isInteger(packageDetails.quota) || packageDetails.quota < 0
      || !Number.isInteger(packageDetails.seats) || packageDetails.seats < 0 || packageDetails.seats > packageDetails.quota
      || !packageDetails.departure || !packageDetails.city || !packageDetails.airline
      || !packageDetails.hotelMakkah || !packageDetails.hotelMadinah
      || !packageDetails.type || !packageDetails.description
    )) {
      setToast("Lengkapi detail paket, gunakan durasi dan angka yang valid, serta pastikan kursi tidak melebihi kuota.");
      return;
    }
    let result: Awaited<ReturnType<typeof writeRecord>>;
    try {
      result = await writeRecord(client, table, active, editRow?.id ?? null, name, detail, amount, status, packageDetails);
    } catch (writeError) {
      setToast(`Gagal menyimpan ke Supabase: ${getErrorMessage(writeError, "koneksi gagal")}`);
      return;
    }
    if (result.error) {
      setToast(`Gagal menyimpan ke Supabase: ${result.error.message}`);
      return;
    }
    try {
      if (table === "bookings") await refreshBookings();
      else if (table === "payments" || table === "packages" || table === "travels") await refreshDashboard();
      await refreshSection(active);
      setToast("Data berhasil disimpan ke Supabase.");
      setModalOpen(false);
      setEditRow(null);
    } catch (refreshError) {
      setToast(`Data tersimpan, tetapi pembaruan tampilan gagal: ${getErrorMessage(refreshError, "kesalahan tidak diketahui")}`);
    }
  }

  async function exportCsv() {
    if (!filteredRows.length) { setToast("Belum ada data untuk diekspor."); return; }
    const lines = [
      columns.map((column) => column.label).join(","),
      ...filteredRows.map((row) => columns.map((column) => `"${String(row[column.key]).replaceAll('"', '""')}"`).join(",")),
    ];
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" }));
    link.download = `${active.toLowerCase().replaceAll(" ", "-")}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  if (!configured) return <main className="auth-screen"><section className="auth-card"><div className="brand auth-brand"><span>UMRAH</span><strong>QU</strong></div><h1>Supabase belum dikonfigurasi</h1><p>Isi <code>NEXT_PUBLIC_SUPABASE_URL</code> dan <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> pada <code>.env.local</code>, lalu mulai ulang server.</p></section></main>;
  if (authLoading) return <main className="auth-screen"><section className="auth-card"><div className="loading-spinner" /><p>Memeriksa sesi admin...</p></section></main>;
  if (!isAdmin) return <AdminLogin />;

  const dashboard = ["Dashboard", "Dashboard Pesanan", "Dashboard Keuangan", "Analitik"].includes(active);
  const visibleNav = navigation.flatMap((group) => [group.label, ...group.items]);

  return <main className={`app-shell ${dark ? "theme-dark" : "theme-light"} ${collapsed ? "sidebar-collapsed" : ""}`}>
    {mobileOpen && <button className="mobile-backdrop" aria-label="Tutup menu" onClick={() => setMobileOpen(false)} />}
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="brand"><span>UMRAH</span><strong>QU</strong></div>
      <nav className="side-nav" aria-label="Navigasi utama">{navigation.map((group) => {
        const Icon = group.icon;
        const isExpanded = expanded.includes(group.label);
        return <div className="nav-group" key={group.label}>
          <button className={`nav-link ${active === group.label || group.items.includes(active) ? "nav-link-active" : ""}`} onClick={() => group.items.length ? setExpanded((current) => isExpanded ? current.filter((item) => item !== group.label) : [...current, group.label]) : selectSection(group.label)}>
            <Icon size={16} /><span>{group.label}</span>{group.items.length > 0 && <ChevronRight className={`nav-chevron ${isExpanded ? "rotated" : ""}`} size={14} />}
          </button>
          {isExpanded && <div className="nav-subitems">{group.items.map((item) => <button key={item} className={`nav-sublink ${active === item ? "nav-sublink-active" : ""}`} onClick={() => selectSection(item)}>{item}</button>)}</div>}
        </div>;
      })}</nav>
      <div className="profile-mini"><div className="avatar">{(profile.name || profile.email || "A").charAt(0).toUpperCase()}</div><div className="profile-text"><strong>{profile.name || "Administrator"}</strong><small>{profile.email}</small></div></div>
    </aside>
    <section className="workspace">
      <header className="topbar">
        <button className="icon-button mobile-menu" aria-label="Buka menu" onClick={() => setMobileOpen(true)}><Menu size={18} /></button>
        <button className="icon-button collapse-button" aria-label="Perkecil navigasi" onClick={() => setCollapsed(!collapsed)}><LayoutDashboard size={16} /></button>
        <label className="global-search"><Search size={15} /><input value={globalSearch} onChange={(event) => setGlobalSearch(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { const found = visibleNav.find((item) => item.toLowerCase().includes(globalSearch.toLowerCase())); if (found) selectSection(found); } }} placeholder="Cari menu..." /><kbd>Ctrl + K</kbd></label>
        <div className="top-actions"><button className="icon-button" aria-label="Ganti tema" onClick={() => setDark(!dark)}>{dark ? <Moon size={17} /> : <Sun size={17} />}</button><button className="icon-button" aria-label="Keluar" onClick={async () => { const client = getSupabaseClient(); if (!client) return; const { error: signOutError } = await client.auth.signOut(); if (signOutError) setToast(`Gagal keluar: ${signOutError.message}`); }}><LogOut size={17} /></button></div>
      </header>
      <div className="page-content" key={active}>
        {dashboard ? <section className="dashboard-page">
          <div className="page-title-row dashboard-heading"><h1>{active === "Dashboard Keuangan" ? "Overview Keuangan" : active}</h1><span className="sync-label" role="status"><span className={realtimeStatus === "error" ? "pulse-dot pulse-dot-error" : "pulse-dot"} /> {realtimeLabel}</span></div>
          {error && <div className="auth-error" role="alert">Gagal memuat data Supabase: {error}</div>}
          {realtimeError && <div className="auth-error" role="status">{realtimeError}</div>}
          <div className="stats-grid">
            {[{ label: "Pendapatan Pesanan", value: money(revenue), icon: Wallet }, { label: "Paket", value: String(packagesCount), icon: Package }, { label: "Pesanan", value: String(bookings.length), icon: FileText }, { label: "Travel", value: String(travelsCount), icon: Building2 }].map((card) => { const Icon = card.icon; return <article className="stat-card" key={card.label}><div className="stat-top"><span>{card.label}</span><Icon size={15} /></div><strong>{card.value}</strong></article>; })}
          </div>
          <div className="chart-grid">
            <article className="panel trend-panel"><div className="panel-heading"><div><h2>Pesanan 7 hari terakhir</h2><p>Jumlah berdasarkan waktu pembuatan data</p></div></div><div className="bar-chart"><div className="bar-columns">{chartPoints.map((point) => <div className="bar-group" key={point.label} tabIndex={0} title={`${point.count} pesanan · ${money(point.amount)}`}><div className="bars"><span className="bar-marketplace" style={{ height: `${point.amount ? Math.max(5, point.amount / maximumAmount * 100) : 0}%` }} /></div><small>{point.label}</small><div className="bar-tooltip"><strong>{point.label}</strong><span>{point.count} pesanan</span><em>{money(point.amount)}</em></div></div>)}</div></div></article>
            <article className="panel revenue-panel"><div className="panel-heading"><div><h2>Pendapatan pembayaran</h2><p>Dari data invoice Supabase</p></div></div><div className="detail-panel"><strong>{money(payments.reduce((sum, item) => sum + item.amount, 0))}</strong><p>{payments.length} transaksi · {paidCount} pesanan lunas</p></div></article>
          </div>
          <div className="lower-grid"><article className="panel recent-panel"><div className="panel-heading"><div><h2>Pesanan Terbaru</h2><p>Data terkini dari Supabase</p></div><button className="text-button" onClick={() => selectSection("Daftar Pesanan")}>Selengkapnya <ArrowUpRight size={14} /></button></div><div className="table-scroll"><table><thead><tr>{dashboardRows.map((column) => <th key={column.key}>{column.label}</th>)}</tr></thead><tbody>{recent.map((row) => <tr key={row.id}>{dashboardRows.map((column) => <td key={column.key}>{column.key === "status" || column.key === "category" ? <span className={statusClass(row[column.key])}>{row[column.key]}</span> : row[column.key] === "value" ? <span className="value-highlight">{row[column.key]}</span> : row[column.key]}</td>)}</tr>)}{recent.length === 0 && <tr><td className="empty-cell" colSpan={dashboardRows.length}>{loading ? "Memuat data..." : "Belum ada pesanan di Supabase."}</td></tr>}</tbody></table></div></article><article className="panel top-travel-panel"><div className="panel-heading"><div><h2>Ringkasan keuangan</h2><p>Data pembayaran tersimpan</p></div><CreditCard size={16} /></div><div className="detail-panel"><strong>{payments.length} transaksi</strong><p>{money(payments.reduce((sum, item) => sum + item.amount, 0))}</p><button className="text-button" onClick={() => selectSection("Transaksi")}>Lihat transaksi <ArrowRight size={14} /></button></div></article></div>
          <div className="dashboard-shortcuts"><button onClick={() => selectSection("Pengajuan Travel")}><Building2 size={16} /> Pengajuan travel <ArrowRight size={14} /></button><button onClick={() => selectSection("Paket Umrah")}><Package size={16} /> Kelola paket umrah <ArrowRight size={14} /></button><button onClick={() => selectSection("FAQ")}><CircleHelp size={16} /> Kelola FAQ <ArrowRight size={14} /></button></div>
        </section> : active === "Pengaturan" ? <section className="settings-page"><h1>Pengaturan</h1><div className="settings-card"><h2>Tampilan</h2><p>Preferensi tema lokal untuk sesi browser ini.</p><button className="button button-outline" onClick={() => setDark(!dark)}>{dark ? "Gunakan tema terang" : "Gunakan tema gelap"}</button><p className="sync-label">Akun: {profile.email}</p></div></section> : <section className="list-page">
          <div className="page-title-row"><div><h1>{active}</h1><span className="sync-label" role="status"><span className={realtimeStatus === "error" ? "pulse-dot pulse-dot-error" : "pulse-dot"} /> {realtimeLabel}</span>{loading && <span className="sync-label"><span className="pulse-dot" /> Menyinkronkan...</span>}</div><button className="button button-primary" onClick={() => { setEditRow(null); setModalOpen(true); }}><Plus size={15} /> Tambah {active}</button></div>
          {error && <div className="auth-error" role="alert">Gagal memuat data: {error}</div>}
          {realtimeError && <div className="auth-error" role="status">{realtimeError}</div>}
          <div className="toolbar"><label className="search-field"><Search size={15} /><input placeholder={`Cari ${active.toLowerCase()}...`} value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></label><div className="toolbar-actions"><label className="select-wrap"><Filter size={14} /><select value={filterStatus} onChange={(event) => { setFilterStatus(event.target.value); setPage(1); }}><option>Semua Status</option>{Array.from(new Set(rows.map((row) => row.status))).map((status) => <option key={status}>{status}</option>)}</select><ChevronDown size={13} /></label><button className="button button-outline" onClick={() => void exportCsv()}><ArrowDownToLine size={14} /> Export CSV</button></div></div>
          <div className="table-card"><div className="table-scroll"><table><thead><tr>{columns.map((column) => <th key={column.key}>{column.label}</th>)}<th>Aksi</th></tr></thead><tbody>{pagedRows.map((row) => <tr key={row.id}>{columns.map((column) => <td key={column.key}>{column.key === "status" || column.key === "category" ? <span className={statusClass(row[column.key])}>{row[column.key]}</span> : row[column.key]}</td>)}<td><button className="table-action" aria-label={`Lihat ${row.name}`} onClick={() => setDetailRow(row)}><Eye size={15} /></button></td></tr>)}{pagedRows.length === 0 && <tr><td className="empty-cell" colSpan={columns.length + 1}>{loading ? "Memuat data..." : search ? "Tidak ada data yang cocok." : "Belum ada data untuk modul ini."}</td></tr>}</tbody></table></div></div>
          <div className="pagination"><span>Per halaman</span><select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}><option value={10}>10</option><option value={25}>25</option><option value={50}>50</option></select><span className="page-count">Halaman {page} / {totalPages} ({filteredRows.length} data)</span><div className="page-buttons"><button disabled={page <= 1} aria-label="Sebelumnya" onClick={() => setPage(page - 1)}><ChevronLeft size={15} /></button><button disabled={page >= totalPages} aria-label="Berikutnya" onClick={() => setPage(page + 1)}><ChevronRight size={15} /></button></div></div>
        </section>}
      </div>
    </section>
    {modalOpen && <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && setModalOpen(false)}><form className="modal-card" onSubmit={(event) => void saveRecord(event)}>
      <div className="modal-heading"><div><span className="eyebrow">{editRow ? "UBAH DATA" : "DATA BARU"}</span><h2>{editRow ? "Edit" : "Tambah"} {active}</h2></div><button type="button" className="icon-button" onClick={() => setModalOpen(false)} aria-label="Tutup"><X size={18} /></button></div>
      <label className="form-field"><span>Nama *</span><input name="name" required defaultValue={editRow?.name ?? ""} /></label>
      <label className="form-field"><span>{tableBySection[active] === "packages" ? "Travel / Agency *" : "Detail *"}</span><input name="detail" required defaultValue={editRow?.detail === "—" ? "" : editRow?.detail ?? ""} /></label>
      <label className="form-field"><span>Nominal (Rp)</span><input name="amount" type="number" min="0" defaultValue={editRow?.amount ?? 0} /></label>
      {tableBySection[active] === "packages" && <div className="package-fields">
        <label className="form-field"><span>Durasi (hari) *</span><input name="duration" type="number" min="1" step="1" required defaultValue={editRow?.packageDetails?.duration || ""} /></label>
        <label className="form-field"><span>Keberangkatan *</span><input name="departure" required defaultValue={editRow?.packageDetails?.departure ?? ""} /></label>
        <label className="form-field"><span>Kota / Tujuan *</span><input name="city" required defaultValue={editRow?.packageDetails?.city ?? ""} /></label>
        <label className="form-field"><span>Maskapai *</span><input name="airline" required defaultValue={editRow?.packageDetails?.airline ?? ""} /></label>
        <label className="form-field"><span>Hotel Makkah *</span><input name="hotel_makkah" required defaultValue={editRow?.packageDetails?.hotelMakkah ?? ""} /></label>
        <label className="form-field"><span>Hotel Madinah *</span><input name="hotel_madinah" required defaultValue={editRow?.packageDetails?.hotelMadinah ?? ""} /></label>
        <label className="form-field"><span>Bintang Hotel (1–5) *</span><input name="stars" type="number" min="1" max="5" step="1" required defaultValue={editRow?.packageDetails?.stars ?? 1} /></label>
        <label className="form-field"><span>Kuota *</span><input name="quota" type="number" min="0" step="1" required defaultValue={editRow?.packageDetails?.quota ?? 0} /></label>
        <label className="form-field"><span>Kursi tersedia *</span><input name="seats" type="number" min="0" step="1" required defaultValue={editRow?.packageDetails?.seats ?? 0} /></label>
        <label className="form-field"><span>Tipe paket *</span><input name="type" required defaultValue={editRow?.packageDetails?.type ?? "Umrah"} /></label>
        <label className="form-field package-full"><span>URL gambar (opsional)</span><input name="image" type="url" defaultValue={editRow?.packageDetails?.image ?? ""} /></label>
        <label className="form-field package-full"><span>Deskripsi *</span><textarea name="description" required defaultValue={editRow?.packageDetails?.description ?? ""} /></label>
      </div>}
      <label className="form-field"><span>Status</span><input name="status" defaultValue={editRow?.status ?? "Aktif"} required /></label>
      <div className="modal-footer"><button type="button" className="button button-outline" onClick={() => setModalOpen(false)}>Batal</button><button type="submit" className="button button-primary"><Check size={15} /> Simpan</button></div>
    </form></div>}
    {detailRow && <div className="overlay drawer-overlay" onMouseDown={(event) => event.target === event.currentTarget && setDetailRow(null)}><aside className="detail-drawer"><div className="drawer-heading"><div><span className="eyebrow">DATA SUPABASE</span><h2>{detailRow.name}</h2><p>{detailRow.id}</p></div><button className="icon-button" onClick={() => setDetailRow(null)} aria-label="Tutup"><X size={18} /></button></div><div className="drawer-content"><div className="detail-panel">{[["Nama", detailRow.name], ["Detail", detailRow.detail], ["Status", detailRow.status], ["Nominal", detailRow.value], ["Kategori", detailRow.category], ["Tanggal", detailRow.date], ["Travel", detailRow.travel]].map(([label, value]) => <div className="detail-field" key={label}><small>{label}</small><strong>{value}</strong></div>)}</div></div><div className="drawer-footer"><button className="button button-outline" onClick={() => setDetailRow(null)}>Tutup</button><button className="button button-primary" onClick={() => { setEditRow(detailRow); setDetailRow(null); setModalOpen(true); }}>Edit data</button></div></aside></div>}
    {toast && <div className={`toast ${toast.startsWith("Gagal") ? "toast-error" : ""}`}><span className="toast-icon">{toast.startsWith("Gagal") ? "!" : <Check size={14} />}</span>{toast}<button aria-label="Tutup notifikasi" onClick={() => setToast("")}><X size={14} /></button></div>}
  </main>;
}

function AdminLogin() {
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const client = getSupabaseClient();
    if (!client) { setError("Konfigurasi Supabase belum tersedia."); return; }
    const formData = new FormData(event.currentTarget);
    setSubmitting(true);
    let errorMessage: string | null;
    try {
      const { error: signInError } = await client.auth.signInWithPassword({
        email: String(formData.get("email") ?? ""), password: String(formData.get("password") ?? ""),
      });
      errorMessage = signInError?.message ?? null;
    } catch (signInError) {
      setError(getErrorMessage(signInError, "Tidak dapat menghubungi Supabase."));
      setSubmitting(false);
      return;
    }
    if (errorMessage) { setError(errorMessage); setSubmitting(false); return; }
    const { data, error: sessionError } = await client.auth.getSession();
    const userRole = data.session?.user.app_metadata?.role || data.session?.user.user_metadata?.role;
    if (sessionError || userRole !== "admin") {
      await client.auth.signOut();
      setError(sessionError?.message ?? "Akun ini belum memiliki akses admin.");
      setSubmitting(false);
    }
  }
  return <main className="auth-screen"><form className="auth-card" onSubmit={(event) => void signIn(event)}><div className="brand auth-brand"><span>UMRAH</span><strong>QU</strong><em>Admin</em></div><label className="form-field"><span>Email</span><input name="email" type="email" required autoComplete="email" /></label><label className="form-field"><span>Kata Sandi</span><input name="password" type="password" required autoComplete="current-password" /></label>{error && <div className="auth-error" role="alert">{error}</div>}<button className="button button-primary auth-submit" disabled={submitting}>{submitting ? "Memverifikasi..." : "Masuk"}</button><small className="auth-note">Masuk menggunakan akun admin Supabase.</small></form></main>;
}
