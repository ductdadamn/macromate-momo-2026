import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { BottomNav } from "@/components/bottom-nav";
import { MoMoPocketBar } from "@/components/momo-pocket-bar";
import "./globals.css";

export const metadata: Metadata = {
  title: "MacroMate — Trợ lý Đi Chợ & Soi Dinh Dưỡng | MoMo Tech Contest 2026",
  description:
    "Trợ lý AI ra quyết định tại kệ hàng siêu thị & chợ Việt Nam trong 3 giây: quy đổi VNĐ/10g Protein, phát hiện bẫy đường ẩn, so kèo đối đầu và tối ưu ngân sách Ví Đi Chợ Tuần.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#d82d8b",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="min-h-screen bg-slate-100 text-slate-900 antialiased">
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

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-950">
                <div className="font-extrabold">Gợi ý test nhanh cho BGK:</div>
                <p className="mt-1 leading-relaxed text-emerald-900">
                  Ngay bên dưới phần Quét Camera là{" "}
                  <strong>4 Kịch bản Kệ Hàng Mẫu 1-Click</strong> để trải nghiệm
                  đầy đủ <em>Soi nhãn → Bấm Chip 0ms → So Kèo → Chốt Ví MoMo</em>{" "}
                  ngay trên máy tính.
                </p>
              </div>
            </div>
          </aside>

          {/* Mobile App Frame */}
          <div className="flex min-h-screen w-full max-w-[460px] flex-col overflow-hidden bg-slate-50 shadow-xl lg:min-h-[calc(100vh-2rem)] lg:rounded-3xl lg:border lg:border-slate-200">
            <MoMoPocketBar />
            <main className="flex-1 space-y-4 p-3.5 pb-6">{children}</main>
            <BottomNav />
          </div>
        </div>
      </body>
    </html>
  );
}
