import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import PwaRegister from "@/components/pwa/PwaRegister";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Ganti dengan domain asli Anda saat deploy agar URL og-image menjadi absolut
  metadataBase: new URL("https://duitgue.basis64.com"),
  title: "Duit.Gue - Manajemen & Analisis Keuangan",
  description:
    "Catat keuangan harian dengan aplikasi Duit.Gue secara gratis dan tanpa iklan.",
  keywords: [
    "duitgue",
    "duit gue",
    "Duit.Gue",
    "manajemen keuangan",
    "analisis keuangan",
    "catat keuangan harian",
    "aplikasi keuangan gratis",
    "pengatur keuangan",
    "keuangan pribadi",
    "anggaran harian",
    "aplikasi keuangan tanpa iklan",
  ],
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Duit.Gue",
  },
  openGraph: {
    title: "Duit.Gue - Manajemen & Analisis Keuangan",
    description:
      "Catat keuangan harian dengan aplikasi Duit.Gue secara gratis dan tanpa iklan.",
    type: "website",
    locale: "id_ID",
    siteName: "Duit.Gue",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Duit.Gue - Manajemen & Analisis Keuangan",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Duit.Gue - Manajemen & Analisis Keuangan",
    description:
      "Catat keuangan harian dengan aplikasi Duit.Gue secara gratis dan tanpa iklan.",
    images: ["/images/og-image.jpg"],
  },
};

// 1e3a8a
export const viewport: Viewport = {
  themeColor: "#1e3a8a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}