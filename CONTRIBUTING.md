# Hướng dẫn Phối hợp Nhóm — MacroMate (MoMo Tech Contest 2026)

> Tài liệu dành cho 3 thành viên: **Viet**, **Zam**, **Zang**.
> **Live Production URL:** https://macromate-momo.vercel.app/
> Mục tiêu chung: Hoàn thiện sản phẩm, test thực địa siêu thị, quay video & chốt toàn bộ 5 deliverables trước **18:00 ngày 03/12/2026**.

---

## 1. Cài đặt môi trường trong 2 phút (Cho Zam & Zang)

```bash
# 1. Clone repo về máy
git clone https://github.com/ductdadamn/macromate-momo-2026.git
cd macromate-momo-2026

# 2. Cài đặt thư viện
npm install

# 3. Tạo file biến môi trường local (KHÔNG commit file này)
cp .env.example .env.local          # macOS / Linux / Git Bash
# Hoặc trên Windows CMD:            copy .env.example .env.local
# Hoặc trên Windows PowerShell:     Copy-Item .env.example .env.local
# Mở .env.local và dán GEMINI_API_KEY (tạo free key bằng Gmail cá nhân trên Google AI Studio — mặc định có 500 lượt/ngày với gemini-3.5-flash-lite)

# 4. Chạy test kiểm tra & bật dev server
npm test
npm run dev
```

Mở `http://localhost:3000` (hoặc mở IP LAN trên điện thoại nếu cùng Wi-Fi để test camera thật).

> **Lưu ý bảo mật:** File `.env.local` đã nằm trong `.gitignore`. Tuyệt đối không đưa `GEMINI_API_KEY` vào code hay commit lên GitHub.

---

## 2. Quy ước Branch & Pull Request (Tránh xung đột code)

* **`main`:** Nhánh sạch luôn chạy được (`npm test && npm run build` pass 100%), kết nối tự động deploy lên Vercel. **Không push code chưa kiểm tra trực tiếp lên `main`.**
* **Tạo nhánh riêng cho mỗi việc:**
  * `feat/viet-<ten-tinh-nang>` (VD: `feat/viet-pitch-docs`)
  * `feat/zam-<ten-tinh-nang>` (VD: `feat/zam-ui-polish`)
  * `feat/zang-<ten-tinh-nang>` (VD: `feat/zang-ai-prompt`)
  * `fix/<ten-ban>-<loi>` (VD: `fix/zam-mobile-header`)
* **Quy trình mỗi ngày:**
  ```bash
  git checkout main && git pull origin main
  git checkout -b feat/zam-ten-viec
  # ... code xong ...
  npm test && npm run typecheck && npm run build
  git add .
  git commit -m "feat: mô tả ngắn gọn việc vừa làm"
  git push -u origin feat/zam-ten-viec
  ```
  Sau đó mở **Pull Request** trên GitHub để 1 thành viên khác review nhanh rồi merge vào `main`.

---

## 3. Gợi ý Phân công 3 Thành viên (26/11 → 03/12/2026)

| Thành viên | Vai trò chính | Đầu việc ưu tiên |
| :--- | :--- | :--- |
| **Viet** | Product, Pitch Deck & Video Demo | Thiết kế **Slide PDF <= 10 trang** (*cố định luôn cho Chung kết 11/12!*), viết **PDF Hướng dẫn 1 trang A4**, quay thực địa siêu thị (cả bản Web PWA & Mobile App) & dựng **Video Demo <= 3 phút**, kiểm soát tiến độ `AGENT.md` và nộp bài trước 18:00 ngày 03/12. |
| **Zam** | Mobile App (`mobile/` Expo) & Mobile UX | Phát triển & chuốt trải nghiệm bản **Expo React Native (`mobile/`)** gọi API `https://macromate-momo.vercel.app/api/scan`, test trên Expo Go & xuất file `.apk` Android (`eas build -p android --profile preview`). |
| **Zang** | Web PWA, AI Pipeline & Thực địa | Tinh chỉnh prompt Gemini (nhãn phụ mờ, Trans Fat ẩn, tem khuyến mãi), tối ưu **Web PWA** cho BGK trên `https://macromate-momo.vercel.app/`, kiểm tra `npm test && npm run build` pass 100% và đóng gói `.zip` sạch. |

---

## 4. Checklist Trước Khi Nộp Bài (03/12/2026)

- [x] Đã deploy live lên Vercel từ nhánh `main`: https://macromate-momo.vercel.app/ (tắt Deployment Protection để BGK truy cập công khai, kiểm tra lại sau mỗi PR merge).
- [ ] Cả bản **Web PWA** (root) lẫn **Expo Mobile App** (`cd mobile && npm run typecheck`) đều sạch lỗi.
- [ ] `npm test && npm run typecheck && npm run build` pass 100% ở nhánh `main`.
- [ ] Đủ 5 deliverables: Live URL, PDF Hướng dẫn 1 trang A4, Source `.zip` (không chứa `node_modules`, `.next`, `.env.local`), Slide PDF <= 10 trang, Video MP4 <= 3 phút (kèm link tải `.apk` dự phòng nếu kịp).
