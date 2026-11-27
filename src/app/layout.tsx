import type { Metadata, Viewport } from "next";
import { Suspense, type ReactNode } from "react";
import { BottomNav } from "@/components/bottom-nav";
import {
  DemoModeSync,
  JudgeSidebarToggle,
} from "@/components/demo-mode-sync";
import { MoMoPocketBar } from "@/components/momo-pocket-bar";
import "./globals.css";

export const metadata: Metadata = {
  title: "MacroMate — Trợ lý Đi Chợ & Soi Dinh Dưỡng | MoMo Tech Contest 2026",
  description:
    "Trợ lý AI ra quyết định nhanh chóng tại kệ hàng siêu thị & chợ Việt Nam: quy đổi VNĐ/10g Protein, phát hiện bẫy đường & chất béo xấu ẩn, so kèo đối đầu và tối ưu ngân sách Ví Đi Chợ Tuần.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "MacroMate",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#d82d8b",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="min-h-screen overflow-x-clip bg-slate-100 text-slate-900 antialiased">
        <div className="mx-auto flex min-h-screen max-w-6xl justify-center gap-6 lg:px-6 lg:py-4">
          {/* Desktop Judge Quick Guide Companion */}
          <aside className="hidden w-80 shrink-0 lg:block">
            <div className="sticky top-6 space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-pink-50 px-3 py-1 text-xs font-bold text-[#a50064] ring-1 ring-pink-200">
                MoMo Tech Contest 2026
              </div>
              <h2 className="text-lg font-black tracking-tight text-slate-900">
                MacroMate — Smart Grocery Assistant
              </h2>
              <p className="text-xs leading-relaxed text-slate-600">
                Ứng dụng Mobile-first hoạt động như một Mini-App trên MoMo,
                giúp người tiêu dùng ra quyết định mua thực phẩm kinh tế & lành
                mạnh ngay tại kệ siêu thị hoặc chợ truyền thống.
              </p>

              <div className="space-y-2 rounded-2xl bg-slate-50 p-3.5 text-xs">
                <div className="font-extrabold text-slate-900">
                  3 Điểm Nhấn Kiến Trúc
                </div>
                <ul className="space-y-1.5 text-slate-600">
                  <li>
                    <strong className="text-slate-800">
                      1. AI Extracts, TS Calculates:
                    </strong>{" "}
                    Gemini Flash AI đọc nhãn/tem giá (tự động dự phòng đa model); TypeScript thuần tính mọi
                    chỉ số &amp; khuyến mãi 0ms.
                  </li>
                  <li>
                    <strong className="text-slate-800">
                      2. Xử lý nhãn VN thực tế:
                    </strong>{" "}
                    Nén ảnh &lt;350KB chạy 4G, 1-Tap Chip quy cách, dữ liệu 26 món
                    chợ Viện Dinh dưỡng.
                  </li>
                  <li>
                    <strong className="text-slate-800">
                      3. Mở rộng quy mô MoMo:
                    </strong>{" "}
                    3 chế độ Gym / Sinh viên / Eat Clean gắn với Ví Đi Chợ Tuần.
                  </li>
                </ul>
              </div>

              <JudgeSidebarToggle />
            </div>
          </aside>

          {/* Mobile App Frame */}
          <div className="flex min-h-screen w-full max-w-[460px] flex-col overflow-hidden bg-slate-50 shadow-xl lg:min-h-[calc(100vh-2rem)] lg:rounded-3xl lg:border lg:border-slate-200">
            <Suspense fallback={null}>
              <DemoModeSync />
            </Suspense>
            <MoMoPocketBar />
            <main className="min-w-0 flex-1 space-y-4 overflow-x-clip p-3.5 pb-6">{children}</main>
            <BottomNav />
          </div>
        </div>
      </body>
    </html>
  );
}
