import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

// Be Vietnam Pro — font chính, hỗ trợ tiếng Việt
const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-be-vietnam",
  display: "swap",
});

// Inter — font phụ (số liệu, dashboard)
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Tuyên Food — Đặt đồ ăn, giao tận nơi",
    template: "%s · Tuyên Food",
  },
  description:
    "Nền tảng đặt đồ ăn trực tuyến có giao hàng. Hàng nghìn món ngon từ những nhà hàng tốt nhất quanh bạn, giao nhanh tận nơi.",
  keywords: ["đặt đồ ăn", "giao đồ ăn", "food delivery", "Tuyên Food"],
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#171210" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className={`${beVietnam.variable} ${inter.variable} font-sans`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
