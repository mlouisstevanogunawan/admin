"use client";

import { NotificationsView } from "@/components/notifications/notifications-view";
import { useAdmin } from "@/components/providers/admin-provider";

export default function NotificationsPage() {
  const { bookings } = useAdmin();
  return <NotificationsView bookings={bookings} />;
}
