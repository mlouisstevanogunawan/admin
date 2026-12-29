import type { ReactNode } from "react";
import { AdminProvider } from "@/components/providers/admin-provider";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <AdminProvider>{children}</AdminProvider>;
}
