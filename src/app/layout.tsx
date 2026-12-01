import type { Metadata, Viewport } from "next";
import { Suspense, type ReactNode } from "react";
import { BottomNav } from "@/components/bottom-nav";
import { DemoModeSync } from "@/components/demo-mode-sync";
import { MoMoPocketBar } from "@/components/momo-pocket-bar";
import "./globals.css";

export const metadata: Metadata = {
  title: "MacroMate — Trợ lý Đi Chợ & Soi Dinh Dưỡng | MoMo Tech Contest 2026",
  description:
    "Quét nhãn dinh dưỡng, so sánh chi phí cho mỗi 10 g đạm và quản lý ngân sách đi chợ.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/macromate-logo.png", apple: "/macromate-logo.png" },
  appleWebApp: { capable: true, statusBarStyle: "default", title: "MacroMate" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body className="antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-white focus:p-3"
        >
          Đến nội dung chính
        </a>
        <Suspense fallback={null}>
          <DemoModeSync />
        </Suspense>
        <div className="flex min-h-dvh flex-col">
          <BottomNav />
          <div className="min-w-0 flex-1">
            <MoMoPocketBar />
            <main id="main-content" className="mx-auto max-w-[76rem] px-3.5 pt-3 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-5 sm:pb-8 lg:px-8">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
