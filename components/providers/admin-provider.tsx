"use client";

import {
  createContext,
  FormEvent,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  SessionLoadingScreen,
  UnconfiguredNotice,
} from "@/components/auth/auth-status";
import { DetailSheet } from "@/components/data-table/detail-sheet";
import { RecordDialog } from "@/components/data-table/record-dialog";
import { AdminShell } from "@/components/layout/admin-shell";
import type { ThemeMode } from "@/components/settings/theme-selector";
import { AccessDenied } from "@/components/shared/access-denied";
import { ToastNotice } from "@/components/shared/toast-notice";
import {
  DEFAULT_EXPANDED_GROUPS,
  getRouteFromSection,
  getSectionFromPathname,
  TABLE_BY_SECTION,
} from "@/config/navigation";
import {
  canAccessRoute,
  canApproveRoute,
  canWriteRoute,
  getRoutePermission,
} from "@/config/permissions";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { useAdminData } from "@/hooks/use-admin-data";
import { createPresetDateRange } from "@/lib/analytics";
import { getErrorMessage } from "@/lib/format";
import {
  deleteRecord,
  isDisallowedCategory,
  updateRecordStatus,
  validatePackageDetails,
  writeRecord,
} from "@/lib/records";
import { getSupabaseClient } from "@/lib/supabase";
import type {
  AdminProfile,
  AdminRole,
  DateRange,
  PackageDetails,
  PermissionLevel,
  RealtimeStatus,
  Row,
} from "@/types/admin";

const THEME_STORAGE_KEY = "umrahqu-admin-theme";

const FONT_STACK_MAP: Record<string, string> = {
  "sf-pro":
    '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, "Segoe UI", sans-serif',
  inter: 'var(--font-inter), "Inter", sans-serif',
  geist: 'var(--font-geist), "Geist", sans-serif',
  "plus-jakarta": 'var(--font-plus-jakarta), "Plus Jakarta Sans", sans-serif',
  "dm-sans": 'var(--font-dm-sans), "DM Sans", sans-serif',
  outfit: 'var(--font-outfit), "Outfit", sans-serif',
  manrope: 'var(--font-manrope), "Manrope", sans-serif',
  poppins: 'var(--font-poppins), "Poppins", sans-serif',
  nunito: 'var(--font-nunito), "Nunito", sans-serif',
  "ibm-plex": 'var(--font-ibm-plex), "IBM Plex Sans", sans-serif',
};

type AdminContextValue = {
  pathname: string;
  activeSection: string;
  role: AdminRole;
  permission: PermissionLevel;
  canWrite: boolean;
  canApprove: boolean;
  profile: AdminProfile;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  updateProfileLocal: (patch: Partial<AdminProfile>) => void;
  dateRange: DateRange;
  setDateRange: (range: DateRange) => void;
  rowsBySection: Record<string, Row[]>;
  bookings: Row[];
  packagesCount: number;
  packageCountsByTravel: Record<string, number>;
  packageCountsByCategory: Record<string, number>;
  travelsCount: number;
  payments: Row[];
  bankAccounts: Row[];
  cashbackTotal: number;
  loading: boolean;
  error: string;
  realtimeError: string;
  realtimeStatus: RealtimeStatus;
  getSectionRows: (section: string) => Row[];
  navigateToSection: (section: string) => void;
  openCreateDialog: (overrideSection?: string) => void;
  openEditDialog: (row: Row) => void;
  openDetailSheet: (row: Row) => void;
  deleteRecordByRow: (row: Row) => Promise<void>;
  updateStatusByRow: (
    row: Row,
    nextStatus: string,
    options?: { adjustedAmount?: number; notes?: string },
  ) => Promise<void>;
  toggleHoldDepositByRow: (row: Row, nextHold: boolean) => Promise<void>;
  notify: (message: string) => void;
  signOut: () => Promise<void>;
};

const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("useAdmin must be used inside AdminProvider");
  }
  return ctx;
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const activeSection = getSectionFromPathname(pathname);

  const [expanded, setExpanded] = useState<string[]>(DEFAULT_EXPANDED_GROUPS);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [themeMode, setThemeMode] = useState<ThemeMode>("light");
  const [dark, setDark] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>(() =>
    createPresetDateRange("30d"),
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [dialogSection, setDialogSection] = useState<string | null>(null);
  const [editRow, setEditRow] = useState<Row | null>(null);
  const [detailRow, setDetailRow] = useState<Row | null>(null);
  const [toast, setToast] = useState("");
  const [globalSearch, setGlobalSearch] = useState("");

  const {
    configured,
    authLoading,
    role,
    isAdmin,
    profile,
    signOut: authSignOut,
    updateProfileLocal,
  } = useAdminAuth();

  const {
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
  } = useAdminData(activeSection, isAdmin);

  useEffect(() => {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark" || saved === "system") {
      setThemeMode(saved);
    }
    const savedFont = window.localStorage.getItem("umrahqu-admin-font");
    if (savedFont && FONT_STACK_MAP[savedFont]) {
      document.documentElement.style.setProperty(
        "--font-active",
        FONT_STACK_MAP[savedFont],
      );
      document.body.style.fontFamily = FONT_STACK_MAP[savedFont];
    }
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const nextDark =
        themeMode === "system" ? media.matches : themeMode === "dark";
      setDark(nextDark);
      document.documentElement.classList.toggle("dark", nextDark);
    };
    apply();
    window.localStorage.setItem(THEME_STORAGE_KEY, themeMode);
    if (themeMode === "system") {
      media.addEventListener("change", apply);
      return () => media.removeEventListener("change", apply);
    }
  }, [themeMode]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 4000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    if (configured && !authLoading && !role) {
      router.replace("/login");
    }
  }, [configured, authLoading, role, router]);

  if (!configured) return <UnconfiguredNotice />;
  if (authLoading || !role) return <SessionLoadingScreen />;

  const permission = getRoutePermission(pathname, role);
  const canWrite = canWriteRoute(pathname, role);
  const canApprove = canApproveRoute(pathname, role);
  const targetSection = dialogSection ?? activeSection;

  function getSectionRows(section: string): Row[] {
    if (section === "Daftar Pesanan" || section === "Dashboard Pesanan") {
      return bookings;
    }
    if (section === "Invoice") return rowsBySection[section] ?? payments;
    if (section === "Rekening") return rowsBySection[section] ?? bankAccounts;
    return rowsBySection[section] ?? [];
  }

  function navigateToSection(section: string) {
    setMobileOpen(false);
    router.push(getRouteFromSection(section));
  }

  function toggleGroup(label: string) {
    setExpanded((current) =>
      current.includes(label)
        ? current.filter((item) => item !== label)
        : [...current, label],
    );
  }

  function openCreateDialog(overrideSection?: string) {
    const targetPath = overrideSection
      ? getRouteFromSection(overrideSection)
      : pathname;
    if (!canWriteRoute(targetPath, role)) {
      setToast("Gagal: role kamu hanya memiliki akses lihat pada modul ini.");
      return;
    }
    setDialogSection(overrideSection ?? null);
    setEditRow(null);
    setModalOpen(true);
  }

  function openEditDialog(row: Row) {
    if (!canWrite) {
      setToast("Gagal: role kamu hanya memiliki akses lihat pada modul ini.");
      return;
    }
    setDialogSection(null);
    setEditRow(row);
    setDetailRow(null);
    setModalOpen(true);
  }

  async function handleSignOut() {
    const signOutError = await authSignOut();
    if (signOutError) {
      setToast(`Gagal keluar: ${signOutError}`);
      return;
    }
    router.replace("/login");
  }

  async function handleDeleteRecord(row: Row) {
    if (!canWrite) {
      setToast("Gagal: role kamu tidak diizinkan menghapus data ini.");
      return;
    }
    const client = getSupabaseClient();
    const table = TABLE_BY_SECTION[activeSection];
    if (!client || !table) return;
    if (!window.confirm(`Hapus "${row.name}" dari Supabase?`)) return;

    const { error: deleteError } = await deleteRecord(client, table, row.id);
    if (deleteError) {
      setToast(`Gagal menghapus data: ${deleteError.message}`);
      return;
    }

    try {
      if (table === "bookings") await refreshBookings();
      await refreshDashboard();
      await refreshSection(activeSection);
      setToast("Data berhasil dihapus.");
    } catch (refreshError) {
      setToast(
        `Data terhapus, tetapi pembaruan tampilan gagal: ${getErrorMessage(refreshError, "kesalahan tidak diketahui")}`,
      );
    }
  }

  async function handleUpdateStatus(
    row: Row,
    nextStatus: string,
    options?: { adjustedAmount?: number; notes?: string },
  ) {
    if (!canApprove) {
      setToast("Gagal: role kamu tidak memiliki izin mengubah status ini.");
      return;
    }
    const client = getSupabaseClient();
    const table = TABLE_BY_SECTION[activeSection];
    if (!client || !table) return;

    let updateError: { message: string } | null = null;
    if (
      table === "admin_records" &&
      (options?.adjustedAmount !== undefined || options?.notes)
    ) {
      const payload: Record<string, string | number> = { status: nextStatus };
      if (
        options.adjustedAmount !== undefined &&
        Number.isFinite(options.adjustedAmount) &&
        options.adjustedAmount > 0
      ) {
        payload.amount = options.adjustedAmount;
      }
      if (options.notes) {
        const cleanDetail = row.detail.split(" · Catatan:")[0].trim();
        payload.detail = `${cleanDetail} · Catatan: ${options.notes}`;
      }
      const res = await client
        .from("admin_records")
        .update(payload)
        .eq("id", row.id);
      updateError = res.error;
    } else {
      const res = await updateRecordStatus(client, table, row.id, nextStatus);
      updateError = res.error;
    }
    if (updateError) {
      setToast(`Gagal memperbarui status: ${updateError.message}`);
      return;
    }

    try {
      await refreshDashboard();
      await refreshSection(activeSection);
      setToast(`Status "${row.name}" diubah menjadi ${nextStatus}.`);
    } catch (refreshError) {
      setToast(
        `Status diperbarui, tetapi pembaruan tampilan gagal: ${getErrorMessage(refreshError, "kesalahan tidak diketahui")}`,
      );
    }
  }

  async function handleToggleHoldDeposit(row: Row, nextHold: boolean) {
    if (!canWrite) {
      setToast("Gagal: role kamu tidak diizinkan mengubah status Hold Deposit.");
      return;
    }
    const client = getSupabaseClient();
    if (!client) return;

    const cleanDetail = row.detail
      .replaceAll(/\s*\[Hold Deposit\]/gi, "")
      .trim();
    const updatedDetail = nextHold
      ? `${cleanDetail || row.category} [Hold Deposit]`
      : cleanDetail || row.category;

    const { error: updateError } = await client
      .from("admin_records")
      .update({ detail: updatedDetail })
      .eq("id", row.id);

    if (updateError) {
      setToast(`Gagal memperbarui Hold Deposit: ${updateError.message}`);
      return;
    }

    try {
      await refreshSection(activeSection);
      setToast(
        nextHold
          ? `Hold Deposit diaktifkan untuk "${row.name}".`
          : `Hold Deposit dilepas untuk "${row.name}".`,
      );
    } catch (refreshError) {
      setToast(
        `Status tersimpan, tetapi refresh gagal: ${getErrorMessage(refreshError, "kesalahan tidak diketahui")}`,
      );
    }
  }

  async function handleSaveRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const targetPath = getRouteFromSection(targetSection);
    if (!canWriteRoute(targetPath, role)) {
      setToast("Gagal: role kamu tidak memiliki izin menyimpan data ini.");
      return;
    }
    const client = getSupabaseClient();
    const table = TABLE_BY_SECTION[targetSection];
    if (!client || !table) {
      setToast("Supabase belum terhubung.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const detail = String(formData.get("detail") ?? "").trim();
    const rawAmount = formData.get("amount");
    const amount = rawAmount === null ? 0 : Number(rawAmount);
    const status = String(formData.get("status") ?? "Aktif");

    if (!name || !detail || !Number.isFinite(amount) || amount < 0) {
      setToast("Isi nama, detail, dan nominal yang valid.");
      return;
    }

    if (targetSection === "Kategori" && isDisallowedCategory(`${name} ${detail}`)) {
      setToast(
        "Sesuai PRD, platform UmrohQ hanya mendukung kategori Umrah (bukan Haji atau wisata umum).",
      );
      return;
    }

    let packageDetails: PackageDetails | undefined;
    if (table === "packages") {
      packageDetails = {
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
        commissionAmount: Number(formData.get("commission_amount") ?? 2000000),
        cashback: Number(formData.get("cashback") ?? 0),
        commissionDeductionTrigger:
          formData.get("commission_deduction_trigger") === "on_paid"
            ? "on_paid"
            : "on_departure",
        cashbackDeliveryMethod:
          formData.get("cashback_delivery_method") === "cash"
            ? "cash"
            : "bank_transfer",
      };
      const validationError = validatePackageDetails(packageDetails, amount);
      if (validationError) {
        setToast(validationError);
        return;
      }
    }

    let result: Awaited<ReturnType<typeof writeRecord>>;
    try {
      result = await writeRecord({
        client,
        table,
        section: targetSection,
        rowId: editRow?.id ?? null,
        name,
        detail,
        amount,
        status,
        packageDetails,
      });
    } catch (writeError) {
      setToast(
        `Gagal menyimpan ke Supabase: ${getErrorMessage(writeError, "koneksi gagal")}`,
      );
      return;
    }

    if (result.error) {
      setToast(`Gagal menyimpan ke Supabase: ${result.error.message}`);
      return;
    }

    try {
      if (table === "bookings") await refreshBookings();
      await refreshDashboard();
      if (TABLE_BY_SECTION[targetSection]) {
        await refreshSection(targetSection);
      }
      setToast("Data berhasil disimpan ke Supabase.");
      setModalOpen(false);
      setEditRow(null);
      setDialogSection(null);
    } catch (refreshError) {
      setToast(
        `Data tersimpan, tetapi pembaruan tampilan gagal: ${getErrorMessage(refreshError, "kesalahan tidak diketahui")}`,
      );
    }
  }

  const value: AdminContextValue = {
    pathname,
    activeSection,
    role,
    permission,
    canWrite,
    canApprove,
    profile,
    themeMode,
    setThemeMode,
    updateProfileLocal,
    dateRange,
    setDateRange,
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
    getSectionRows,
    navigateToSection,
    openCreateDialog,
    openEditDialog,
    openDetailSheet: setDetailRow,
    deleteRecordByRow: handleDeleteRecord,
    updateStatusByRow: handleUpdateStatus,
    toggleHoldDepositByRow: handleToggleHoldDeposit,
    notify: setToast,
    signOut: handleSignOut,
  };

  return (
    <AdminContext.Provider value={value}>
      <AdminShell
        pathname={pathname}
        role={role}
        expanded={expanded}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        dark={dark}
        globalSearch={globalSearch}
        profile={profile}
        recentBookings={bookings}
        onToggleGroup={toggleGroup}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        onMobileOpenChange={setMobileOpen}
        onGlobalSearchChange={setGlobalSearch}
        onToggleTheme={() => setThemeMode(dark ? "light" : "dark")}
        onSignOut={() => void handleSignOut()}
      >
        {canAccessRoute(pathname, role) ? (
          children
        ) : (
          <AccessDenied pathname={pathname} role={role} />
        )}

        <RecordDialog
          open={modalOpen}
          section={targetSection}
          table={TABLE_BY_SECTION[targetSection]}
          editRow={editRow}
          onOpenChange={(open) => {
            setModalOpen(open);
            if (!open) setDialogSection(null);
          }}
          onSubmit={(event) => void handleSaveRecord(event)}
        />

        <DetailSheet
          row={detailRow}
          onClose={() => setDetailRow(null)}
          onEdit={openEditDialog}
        />

        <ToastNotice message={toast} onClose={() => setToast("")} />
      </AdminShell>
    </AdminContext.Provider>
  );
}
