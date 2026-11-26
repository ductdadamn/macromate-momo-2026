# MacroMate — Trợ lý Đi Chợ & Soi Giá Trị Dinh Dưỡng (MoMo Tech Contest 2026)

**MacroMate** là ứng dụng web ưu tiên di động (Mobile-first Web App) theo định hướng **MoMo Smart Grocery Mini-App**, giải quyết bài toán thực tế tại siêu thị và chợ Việt Nam: người tiêu dùng (đặc biệt là người tập gym, sinh viên tiết kiệm, người ăn Eat Clean) thường tốn nhiều thời gian nhân chia *khẩu phần × khối lượng tịnh ÷ giá khuyến mãi* ngay trước kệ hàng.

Sản phẩm tham dự **MoMo Tech Contest 2026** (*Imagine the Future Workspace: Human Centered. AI Powered*) thuộc nhánh **Trợ lý AI (Trợ lý Mua sắm & Trợ lý Tài chính Cá nhân)**.

---

## Tính năng Cốt lõi (MVP)

1. **Smart Dual-Scan & Quick Price (Gemini 3.8 Flash + Structured JSON):**
   * Chụp/tải 1–3 ảnh cùng lúc (Bảng thành phần dinh dưỡng + Tem giá kệ hàng + Mặt trước bao bì) hoặc chụp 1 ảnh nhãn + gõ nhanh giá bán.
   * Tự động nén ảnh phía client (`<= 1280px`, JPEG `< 350KB`) trước khi gửi lên API để tối ưu tốc độ trên 4G và tương thích giới hạn payload serverless.
   * Cơ chế **1-Tap Missing Info Chips**: Khi nhãn VN chỉ ghi theo `100g/100ml` và thiếu trọng lượng tổng, người dùng chạm 1 lần để chọn quy cách phổ biến (`180ml`, `Lốc 4×180ml`, `500g`...) và hệ thống tính lại tức thì (`0ms`) ở client.
   * Tự động phát hiện **Bẫy Marketing & Đường ẩn (Nutri-Trap)**.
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

## Kiến trúc & Công nghệ ("AI Extracts, TypeScript Calculates")

* **Framework:** Next.js 15 (App Router, TypeScript `strict: true`)
* **Styling & UI:** Tailwind CSS v4, Lucide Icons
* **State Management:** Zustand (`persist` vào `localStorage`)
* **AI Vision:** Google Gemini API (`@google/genai`, model `gemini-3.8-flash`, `responseSchema` JSON chặt chẽ). Toàn bộ phép toán quy đổi khẩu phần, khuyến mãi `Mua X tặng Y`, `VNĐ / 10g Protein`, `Protein Density %` và xếp hạng `S/A/B/C/D` được thực thi bằng TypeScript thuần (`src/lib/nutrition-math.ts`) có Unit Test bằng **Vitest**.
* **Validation:** Zod

---

## Hướng dẫn Cài đặt & Chạy Local

### Yêu cầu
* Node.js `>= 20.x`
* API Key từ Google AI Studio (`GEMINI_API_KEY`) — *nếu chưa có key, app vẫn chạy đầy đủ tính năng Kệ Hàng Mẫu 1-Click, Chợ Tươi Sống, Compare Mode và Ví Đi Chợ Tuần.*

### Các bước chạy
```bash
# 1. Cài đặt thư viện
npm install

# 2. Tạo file biến môi trường
cp .env.example .env.local
# Mở .env.local và điền GEMINI_API_KEY=...

# 3. Chạy unit test kiểm tra công thức toán học
npm test

# 4. Chạy development server
npm run dev
```

Truy cập `http://localhost:3000`.

### Deploy lên Vercel
1. Đẩy source code lên GitHub hoặc chạy `vercel`.
2. Thêm biến môi trường `GEMINI_API_KEY` trong phần **Settings -> Environment Variables** trên Vercel.
3. Build & truy cập URL công khai.

---

## Khai báo Công cụ AI & Tài nguyên Bên thứ ba (Theo Thể lệ Cuộc thi)

* **Google Gemini API (`gemini-3.8-flash` qua `@google/genai`):** Sử dụng cho tính năng bóc tách văn bản/bảng dinh dưỡng và tem giá từ ảnh chụp sản phẩm.
* **Thư viện mã nguồn mở:** `next`, `react`, `react-dom`, `zustand`, `zod`, `lucide-react`, `clsx`, `tailwind-merge`, `tailwindcss`, `vitest`, `typescript`.
* **Dữ liệu tham chiếu dinh dưỡng:** Bảng Thành phần Thực phẩm Việt Nam — Viện Dinh dưỡng Quốc gia (dành cho 26 món thực phẩm tươi sống chợ VN) kết hợp khảo sát giá bán lẻ tham khảo tại hệ thống siêu thị Việt Nam.
