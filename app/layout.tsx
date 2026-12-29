import type { Metadata } from "next";
import {
  DM_Sans,
  Geist,
  IBM_Plex_Sans,
  Inter,
  Manrope,
  Nunito,
  Outfit,
  Plus_Jakarta_Sans,
  Poppins,
} from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-outfit",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-nunito",
});

const geist = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-geist",
});

const ibmPlex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex",
});

const fontVars = [
  inter.variable,
  dmSans.variable,
  outfit.variable,
  plusJakarta.variable,
  poppins.variable,
  manrope.variable,
  nunito.variable,
  geist.variable,
  ibmPlex.variable,
].join(" ");

export const metadata: Metadata = {
  title: "UmrahQu — Admin Dashboard",
  description:
    "Kelola perjalanan umrah, pesanan, mitra, dan operasional UmrahQu.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={fontVars} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
