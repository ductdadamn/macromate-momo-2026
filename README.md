# MacroMate — Trợ lý Đi Chợ & Soi Giá Trị Dinh Dưỡng (MoMo Tech Contest 2026)

> **Trạng thái:** Đã triển khai trực tuyến trên **Vercel Production** (không yêu cầu đăng nhập — trải nghiệm trực tiếp trên cả điện thoại và máy tính).
> **Live Demo URL:** https://macromate-momo.vercel.app/

**MacroMate** là ứng dụng web ưu tiên di động (Mobile-first Web App) theo định hướng **MoMo Smart Grocery Mini-App**, giải quyết bài toán thực tế tại siêu thị và chợ Việt Nam: người tiêu dùng (người tập gym, sinh viên tiết kiệm, người ăn Eat Clean) thường tốn nhiều thời gian đứng trước kệ hàng để nhân chia *khẩu phần × khối lượng tịnh ÷ giá khuyến mãi*.

Sản phẩm tham dự **MoMo Tech Contest 2026** (*Imagine the Future Workspace: Human Centered. AI Powered*) thuộc nhánh **Trợ lý AI (Trợ lý Mua sắm & Trợ lý Tài chính Cá nhân)**.

---

## Tính năng Cốt lõi (MVP)

1. **Smart Dual-Scan & Quick Price (Gemini Flash Multi-Model Failover + Structured JSON):**
   * Chụp/tải 1–3 ảnh cùng lúc (Bảng thành phần dinh dưỡng + Tem giá kệ hàng + Mặt trước bao bì) hoặc chụp 1 ảnh nhãn + gõ nhanh giá bán.
   * Tự động nén ảnh phía client (`<= 1280px`, JPEG `< 350KB`) trước khi gửi lên API để tối ưu tốc độ trên 4G (~`3.6 giây/lượt`) và tương thích giới hạn payload serverless của Vercel.
   * Tự động chuyển dự phòng **3 model Gemini (`gemini-3.5-flash-lite` → `gemini-3.6-flash` → `gemini-3.8-flash`)** với `ThinkingLevel.LOW` và `maxDuration = 60` để đảm bảo không gián đoạn khi gặp nghẽn `503` hoặc giới hạn quota `429`.
   * Cơ chế **1-Tap Missing Info Chips**: Khi nhãn VN chỉ ghi theo `100g/100ml` và thiếu trọng lượng tổng, người dùng chạm 1 lần để chọn quy cách phổ biến (`180ml`, `Lốc 4×180ml`, `500g`...) và hệ thống tính lại tức thì (`0ms`) ở client.
   * Xử lý trung thực nhãn thiếu dòng Đường (`sugar_g: null` hiển thị **`Không ghi`** thay vì `0g` và không cộng điểm Eat Clean sai lệch) + cảnh báo **Bẫy Marketing & Đường ẩn (Nutri-Trap)**.
2. **Danh mục Chợ Tươi Sống Việt Nam (26 món chuẩn Viện Dinh dưỡng):**
   * Xử lý thực phẩm tươi sống không có nhãn (*ức gà, trứng gà/vịt, đậu phụ, thịt bò, cá basa, tôm...*), chỉ cần nhập giá theo đơn vị quen thuộc (`đ/kg`, `đ/chục`, `đ/bìa`).
3. **Compare Mode (So Kèo Đối Đầu 2–3 Món Trên Kệ):**
   * Tự động vinh danh **Vua Kinh Tế**, **Vua Đạm Sạch**, **Chốt Kèo Tối Ưu** theo Persona Mode và tính số tiền tiết kiệm ước tính mỗi tháng.
4. **Ví Đi Chợ Tuần (MoMo Grocery Pocket) & 3 Persona Modes:**
   * Chuyển đổi 1 chạm giữa **Gym**, **Sinh viên tiết kiệm**, **Eat Clean / Ít đường**.
   * Theo dõi ngân sách tuần, tổng Protein đã gom và tiền tiết kiệm so với mặt bằng chung ngành hàng.
5. **Kệ Hàng Mẫu 1-Click cho BGK (Judge Demo Mode):**
   * Cài sẵn 4 kịch bản thực tế tại siêu thị Việt Nam để Ban Giám khảo dùng thử toàn bộ luồng sản phẩm ngay trên máy tính.

---

## Kiến trúc & Công nghệ (`"AI Extracts, TypeScript Calculates"`)

* **Dual-Track Frontend (Web PWA + Native Mobile App):**
  * **Web PWA (Thư mục gốc `src/`):** Next.js 15 (App Router, TypeScript `strict: true`), Tailwind CSS v4, cài được full màn hình lên iOS/Android qua `manifest.webmanifest`.
  * **Mobile App (`mobile/`):** Expo (React Native + TypeScript) dùng chung toàn bộ lõi toán học & dữ liệu VN (`scripts/sync-mobile-core.mjs`), gọi trực tiếp `/api/scan` trên Vercel. Xem hướng dẫn chạy tại [mobile/README.md](./mobile/README.md).
* **State Management:** Zustand (`persist` vào `localStorage` trên Web / `AsyncStorage` trên Mobile)
* **AI Vision:** Google Gemini API (`@google/genai`) với chuỗi model dự phòng **`gemini-3.5-flash-lite` → `gemini-3.6-flash` → `gemini-3.8-flash`** (500 lượt/ngày trên Free Tier cho model chính), `ThinkingLevel.LOW`, `responseSchema` JSON chặt chẽ và hiển thị động đúng `modelUsed` trên UI. Toàn bộ phép toán quy đổi khẩu phần, khuyến mãi `Mua X tặng Y`, `VNĐ / 10g Protein`, `Protein Density %` và xếp hạng `S/A/B/C/D` được thực thi bằng TypeScript thuần ([src/lib/nutrition-math.ts](./src/lib/nutrition-math.ts)) có **19/19 Unit Test pass** bằng **Vitest**.
* **Validation:** Zod

---

## Hướng dẫn Cài đặt & Chạy Local

### Yêu cầu
* Node.js `>= 20.x`
* API Key từ Google AI Studio (`GEMINI_API_KEY`) — *nếu chưa có key, app vẫn chạy đầy đủ tính năng Kệ Hàng Mẫu 1-Click, Chợ Tươi Sống, Compare Mode và Ví Đi Chợ Tuần.*

### Các bước chạy

#### Cách A — macOS / Linux / Windows (Git Bash)
```bash
# 1. Cài đặt thư viện
npm install

# 2. Tạo file biến môi trường
cp .env.example .env.local
# Mở .env.local và điền GEMINI_API_KEY=...
# (Tùy chọn) GEMINI_MODEL=gemini-3.5-flash-lite

# 3. Chạy unit test & typecheck
npm test
npm run typecheck

# 4. Chạy development server
npm run dev
```

#### Cách B — Windows (Command Prompt / PowerShell)
* **Trên Command Prompt (`cmd`):**
  ```bat
  npm install
  copy .env.example .env.local
  notepad .env.local
  npm test
  npm run typecheck
  npm run dev
  ```
* **Trên PowerShell:** Thay dòng copy bằng `Copy-Item .env.example .env.local`. *(Nếu PowerShell báo lỗi chặn chạy script `npm`, mở Command Prompt / Git Bash hoặc chạy 1 lần: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`).*

Truy cập `http://localhost:3000`.

### Deploy trên Vercel (Auto-Deploy từ `main`)
1. Kết nối repository GitHub `macromate-momo-2026` với Vercel (mỗi lần merge PR vào `main`, Vercel tự động build & cập nhật).
2. Trong **Project Settings → Environment Variables**, cấu hình:
   * `GEMINI_API_KEY`: API key Google AI Studio (bắt buộc).
   * `GEMINI_MODEL` *(tùy chọn)*: mặc định đã ưu tiên `gemini-3.5-flash-lite`.
3. Trong **Project Settings → Deployment Protection**, tắt bảo vệ đăng nhập Vercel để Ban Giám khảo mở thẳng link công khai trên cả điện thoại và máy tính.

---

## Đội ngũ & Tài liệu Dự án

* **Đội thi MacroMate:** **Viet** (Product, Pitch Deck & Video Demo), **Zam** (Frontend, Mobile UX & Judge Demo), **Zang** (AI Pipeline, Dữ liệu VN & Deploy).
* Tài liệu kiến trúc hệ thống: [AGENT.md](./AGENT.md)
* Quy ước làm việc nhóm & phân công: [CONTRIBUTING.md](./CONTRIBUTING.md)

---

## Khai báo Công cụ AI & Tài nguyên Bên thứ ba (Theo Thể lệ Cuộc thi)

* **Google Gemini API (`gemini-3.5-flash-lite`, `gemini-3.6-flash`, `gemini-3.8-flash` qua `@google/genai`):** Sử dụng cho tính năng bóc tách văn bản/bảng dinh dưỡng và tem giá từ ảnh chụp sản phẩm.
* **Thư viện mã nguồn mở:** `next`, `react`, `react-dom`, `zustand`, `zod`, `lucide-react`, `clsx`, `tailwind-merge`, `tailwindcss`, `vitest`, `typescript`.
* **Dữ liệu tham chiếu dinh dưỡng:** Bảng Thành phần Thực phẩm Việt Nam — Viện Dinh dưỡng Quốc gia (dành cho 26 món thực phẩm tươi sống chợ VN) kết hợp khảo sát giá bán lẻ tham khảo tại hệ thống siêu thị Việt Nam.
