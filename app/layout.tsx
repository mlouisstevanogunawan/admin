import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UmrahQu — Admin Dashboard",
  description: "Kelola perjalanan umrah, pesanan, mitra, dan operasional UmrahQu.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
