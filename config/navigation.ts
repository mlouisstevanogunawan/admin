import {
  Activity,
  Building2,
  FileText,
  Headphones,
  LayoutGrid,
  Package,
  Settings,
  Shield,
  Wallet,
} from "lucide-react";
import type { Column, NavGroup } from "@/types/admin";

export const NAVIGATION: NavGroup[] = [
  { label: "Dashboard", icon: LayoutGrid, href: "/", items: [] },
  {
    label: "Pesanan",
    icon: FileText,
    items: [
      { key: "Dashboard Pesanan", label: "Dashboard", href: "/orders-dashboard" },
      { key: "Daftar Pesanan", label: "Daftar Pesanan", href: "/bookings" },
    ],
  },
  {
    label: "Keuangan",
    icon: Wallet,
    items: [
      { key: "Dashboard Keuangan", label: "Dashboard", href: "/finance" },
      { key: "Transaksi", label: "Transaksi", href: "/transactions" },
      { key: "Invoice", label: "Invoice", href: "/invoices" },
      { key: "Rekening", label: "Rekening", href: "/finance/bank-accounts" },
      {
        key: "Saldo Travel",
        label: "Saldo Travel",
        href: "/deposits",
        children: [
          { key: "Saldo Travel", label: "Deposit", href: "/deposits" },
          {
            key: "Verifikasi Top Up",
            label: "Verifikasi Top Up",
            href: "/deposits/topups",
          },
          { key: "Klaim Cashback", label: "Pencairan", href: "/withdraws" },
        ],
      },
    ],
  },
  {
    label: "Kemitraan",
    icon: Building2,
    items: [
      {
        key: "Pengajuan Travel",
        label: "Pengajuan",
        href: "/travels/registrations",
      },
      { key: "Mitra Travel", label: "Travel", href: "/travels" },
      {
        key: "Dokumen Legalitas",
        label: "Dokumen",
        href: "/travels/documents",
      },
      {
        key: "Kelola Custom Domain",
        label: "Web & Domain",
        href: "/domains",
        children: [
          { key: "Kelola Custom Domain", label: "Domain", href: "/domains" },
          { key: "Kelola Website Travel", label: "Website", href: "/websites" },
        ],
      },
    ],
  },
  {
    label: "Master Data",
    icon: Package,
    items: [
      { key: "Paket Umrah", label: "Paket", href: "/packages" },
      { key: "Kategori", label: "Kategori", href: "/categories" },
      {
        key: "Pertanyaan Agen",
        label: "Pertanyaan Agen",
        href: "/agent-questions",
      },
      { key: "Hotel", label: "Hotel", href: "/hotels" },
      { key: "Maskapai", label: "Maskapai", href: "/airlines" },
    ],
  },
  {
    label: "Dukungan",
    icon: Headphones,
    items: [
      { key: "Keluhan Pelanggan", label: "Keluhan", href: "/complaints" },
      { key: "Ulasan Pengguna", label: "Ulasan", href: "/reviews" },
      { key: "FAQ", label: "FAQ", href: "/faqs" },
    ],
  },
  {
    label: "Administrator",
    icon: Shield,
    items: [
      { key: "Pengguna", label: "Pengguna", href: "/users" },
      { key: "Log Aktivitas", label: "Aktivitas", href: "/activity-logs" },
    ],
  },
  { label: "Analitik", icon: Activity, href: "/analytics", items: [] },
  { label: "Pengaturan", icon: Settings, href: "/settings", items: [] },
];

export const DEFAULT_EXPANDED_GROUPS = [
  "Pesanan",
  "Keuangan",
  "Kemitraan",
  "Saldo Travel",
  "Web & Domain",
];

export const SECTION_BY_ROUTE: Record<string, string> = {
  "/": "Dashboard",
  "/orders-dashboard": "Dashboard Pesanan",
  "/bookings": "Daftar Pesanan",
  "/finance": "Dashboard Keuangan",
  "/transactions": "Transaksi",
  "/invoices": "Invoice",
  "/finance/bank-accounts": "Rekening",
  "/deposits": "Saldo Travel",
  "/deposits/topups": "Verifikasi Top Up",
  "/withdraws": "Klaim Cashback",
  "/travels/registrations": "Pengajuan Travel",
  "/travels": "Mitra Travel",
  "/travels/documents": "Dokumen Legalitas",
  "/domains": "Kelola Custom Domain",
  "/websites": "Kelola Website Travel",
  "/packages": "Paket Umrah",
  "/categories": "Kategori",
  "/agent-questions": "Pertanyaan Agen",
  "/hotels": "Hotel",
  "/airlines": "Maskapai",
  "/complaints": "Keluhan Pelanggan",
  "/reviews": "Ulasan Pengguna",
  "/faqs": "FAQ",
  "/users": "Pengguna",
  "/activity-logs": "Log Aktivitas",
  "/analytics": "Analitik",
  "/settings": "Pengaturan",
  "/notifications": "Notifikasi",
};

export const ROUTE_BY_SECTION: Record<string, string> = Object.fromEntries(
  Object.entries(SECTION_BY_ROUTE).map(([route, section]) => [section, route]),
);

export function getSectionFromPathname(pathname: string): string {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
  return SECTION_BY_ROUTE[normalized] ?? "Dashboard";
}

export function getRouteFromSection(section: string): string {
  return ROUTE_BY_SECTION[section] ?? "/";
}

export const ALL_MENU_ITEMS = NAVIGATION.flatMap((group) => [
  ...(group.href
    ? [{ key: group.label, label: group.label, href: group.href }]
    : []),
  ...group.items.flatMap((item) => [
    ...(!item.children
      ? [
          {
            key: item.key,
            label:
              item.label === "Dashboard"
                ? item.key
                : `${group.label} · ${item.label}`,
            href: item.href,
          },
        ]
      : []),
    ...(item.children ?? []).map((child) => ({
      key: child.key,
      label: `${group.label} · ${item.label} · ${child.label}`,
      href: child.href,
    })),
  ]),
]);

export const REALTIME_TABLES = [
  "bookings",
  "packages",
  "travels",
  "payments",
  "faqs",
  "admin_records",
] as const;

export const TABLE_BY_SECTION: Record<string, string> = {
  "Dashboard Pesanan": "bookings",
  "Daftar Pesanan": "bookings",
  "Dashboard Keuangan": "payments",
  Transaksi: "payments",
  Invoice: "payments",
  Rekening: "admin_records",
  "Saldo Travel": "admin_records",
  "Verifikasi Top Up": "admin_records",
  "Klaim Cashback": "admin_records",
  "Pengajuan Travel": "admin_records",
  "Mitra Travel": "travels",
  "Dokumen Legalitas": "admin_records",
  "Kelola Custom Domain": "admin_records",
  "Kelola Website Travel": "admin_records",
  "Paket Umrah": "packages",
  Kategori: "admin_records",
  "Pertanyaan Agen": "admin_records",
  Hotel: "admin_records",
  Maskapai: "admin_records",
  "Keluhan Pelanggan": "admin_records",
  "Ulasan Pengguna": "admin_records",
  FAQ: "faqs",
  Pengguna: "admin_records",
  "Log Aktivitas": "admin_records",
};

export const DASHBOARD_BOOKING_COLUMNS: Column[] = [
  { key: "code", label: "Pesanan" },
  { key: "name", label: "Pemesan" },
  { key: "detail", label: "Paket & Keberangkatan" },
  { key: "value", label: "Bayar & Kurang" },
  { key: "status", label: "Status" },
  { key: "date", label: "Last Update" },
];

export const DEFAULT_COLUMNS: Column[] = [
  { key: "name", label: "Nama" },
  { key: "detail", label: "Detail" },
  { key: "category", label: "Kategori" },
  { key: "status", label: "Status" },
  { key: "value", label: "Nominal" },
  { key: "date", label: "Tanggal" },
];

export const COLUMNS_BY_SECTION: Record<string, Column[]> = {
  "Daftar Pesanan": DASHBOARD_BOOKING_COLUMNS,
  Transaksi: [
    { key: "code", label: "No. Invoice" },
    { key: "detail", label: "Deskripsi" },
    { key: "travel", label: "Channel" },
    { key: "value", label: "Nominal" },
    { key: "date", label: "Tanggal" },
    { key: "status", label: "Status" },
  ],
  Invoice: [
    { key: "code", label: "No. Invoice" },
    { key: "name", label: "Nama" },
    { key: "detail", label: "Deskripsi" },
    { key: "value", label: "Nominal" },
    { key: "date", label: "Tanggal" },
    { key: "status", label: "Status" },
  ],
  "Mitra Travel": [
    { key: "name", label: "Travel" },
    { key: "detail", label: "Kota" },
    { key: "travel", label: "Email" },
    { key: "status", label: "Status" },
    { key: "date", label: "Terdaftar" },
  ],
  "Paket Umrah": [
    { key: "name", label: "Paket" },
    { key: "detail", label: "Travel" },
    { key: "value", label: "Harga" },
    { key: "category", label: "Kategori" },
    { key: "status", label: "Status" },
  ],
  FAQ: [
    { key: "name", label: "Pertanyaan" },
    { key: "detail", label: "Jawaban" },
    { key: "category", label: "Kategori" },
    { key: "status", label: "Status" },
    { key: "date", label: "Tanggal" },
  ],
  Rekening: [
    { key: "name", label: "Nama Bank" },
    { key: "detail", label: "Nomor Rekening" },
    { key: "category", label: "Pemilik / Label" },
    { key: "status", label: "Status" },
    { key: "date", label: "Tanggal" },
  ],
};

export function getColumnsForSection(section: string): Column[] {
  return COLUMNS_BY_SECTION[section] ?? DEFAULT_COLUMNS;
}
