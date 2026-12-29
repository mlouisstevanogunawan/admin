import type { LucideIcon } from "lucide-react";

export type AdminRole = "admin" | "operational" | "finance";

export type PermissionLevel = "full" | "view" | "approve" | "none";

export type PackageDetails = {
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
  cashback?: number;
  commissionAmount?: number;
  commissionDeductionTrigger?: "on_departure" | "on_paid";
  cashbackDeliveryMethod?: "bank_transfer" | "cash";
  isSharedToMarketplace?: boolean;
};

export type Row = {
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
  source?: string;
  groupCode?: string;
  paidAmount?: number;
  remainingAmount?: number;
  packageDetails?: PackageDetails;
};

export type DbRow = Record<string, string | number | boolean | null>;

export type Column = {
  key: Exclude<keyof Row, "packageDetails" | "source">;
  label: string;
};

export type NavChild = {
  key: string;
  label: string;
  href: string;
};

export type NavItem = {
  key: string;
  label: string;
  href: string;
  children?: NavChild[];
};

export type NavGroup = {
  label: string;
  icon: LucideIcon;
  href?: string;
  items: NavItem[];
};

export type AdminProfile = {
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  role?: AdminRole;
};

export type RealtimeStatus = "connecting" | "connected" | "error";

export type DateRange = {
  start: Date;
  end: Date;
  preset: "7d" | "30d" | "90d" | "all" | "custom";
};

export type BucketRange = {
  label: string;
  start: number;
  end: number;
};

export type GroupedBarDatum = {
  label: string;
  values: { key: string; label: string; value: number; color: string }[];
  subtitle?: string;
};

export type LineDatum = {
  label: string;
  value: number;
  tooltipTitle?: string;
  tooltipSub?: string;
};

export type DonutSlice = {
  label: string;
  value: number;
  color: string;
};
