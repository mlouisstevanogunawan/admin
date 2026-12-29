import type { AdminRole, PermissionLevel } from "@/types/admin";

export const ALLOWED_DASHBOARD_ROLES: readonly AdminRole[] = [
  "admin",
  "operational",
  "finance",
] as const;

export const ROLE_LABELS: Record<AdminRole, string> = {
  admin: "Admin",
  operational: "Operational",
  finance: "Finance",
};

/**
 * Mengambil role teknis strictly dari `app_metadata.role` (bukan `user_metadata`),
 * karena `raw_user_meta_data` dapat diubah sendiri oleh user lewat browser.
 */
export function resolveAdminRole(
  appMetadata: Record<string, unknown> | undefined,
): AdminRole | null {
  const raw = String(appMetadata?.role ?? "").toLowerCase();
  if (raw === "admin" || raw === "operational" || raw === "finance") {
    return raw;
  }
  return null;
}

/**
 * Matriks hak akses Platform Admin Dashboard sesuai PRD UmrohQ.
 * Key = pathname bersih App Router.
 */
export const ROUTE_PERMISSIONS: Record<
  string,
  Record<AdminRole, PermissionLevel>
> = {
  "/": { admin: "full", operational: "view", finance: "view" },
  "/analytics": { admin: "full", operational: "view", finance: "view" },
  "/orders-dashboard": { admin: "full", operational: "view", finance: "view" },
  "/bookings": { admin: "full", operational: "view", finance: "view" },
  "/notifications": { admin: "full", operational: "view", finance: "view" },

  // Keuangan & Deposit
  "/finance": { admin: "full", operational: "view", finance: "full" },
  "/transactions": { admin: "full", operational: "view", finance: "full" },
  "/invoices": { admin: "full", operational: "view", finance: "full" },
  "/finance/bank-accounts": { admin: "full", operational: "none", finance: "full" },
  "/deposits": { admin: "full", operational: "view", finance: "full" },
  "/deposits/topups": { admin: "full", operational: "view", finance: "full" },
  "/withdraws": { admin: "full", operational: "view", finance: "full" },

  // Kemitraan & Website
  "/travels": { admin: "full", operational: "approve", finance: "none" },
  "/travels/registrations": { admin: "full", operational: "full", finance: "none" },
  "/travels/documents": { admin: "full", operational: "full", finance: "none" },
  "/domains": { admin: "full", operational: "full", finance: "none" },
  "/websites": { admin: "full", operational: "full", finance: "none" },

  // Master Data
  "/packages": { admin: "full", operational: "view", finance: "view" },
  "/categories": { admin: "full", operational: "view", finance: "none" },
  "/agent-questions": { admin: "full", operational: "view", finance: "none" },
  "/hotels": { admin: "full", operational: "view", finance: "none" },
  "/airlines": { admin: "full", operational: "view", finance: "none" },

  // Dukungan & CMS
  "/complaints": { admin: "full", operational: "full", finance: "view" },
  "/reviews": { admin: "full", operational: "full", finance: "none" },
  "/faqs": { admin: "full", operational: "full", finance: "none" },

  // Pengguna & Pengaturan
  "/users": { admin: "full", operational: "view", finance: "none" },
  "/activity-logs": { admin: "full", operational: "view", finance: "view" },
  "/settings": { admin: "full", operational: "view", finance: "view" },
};

export function getRoutePermission(
  pathname: string,
  role: AdminRole | null | undefined,
): PermissionLevel {
  if (!role) return "none";
  if (role === "admin") return "full";
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
  return ROUTE_PERMISSIONS[normalized]?.[role] ?? "none";
}

export function canAccessRoute(
  pathname: string,
  role: AdminRole | null | undefined,
): boolean {
  return getRoutePermission(pathname, role) !== "none";
}

export function canWriteRoute(
  pathname: string,
  role: AdminRole | null | undefined,
): boolean {
  return getRoutePermission(pathname, role) === "full";
}

export function canApproveRoute(
  pathname: string,
  role: AdminRole | null | undefined,
): boolean {
  const perm = getRoutePermission(pathname, role);
  return perm === "full" || perm === "approve";
}
