# Hướng dẫn Phối hợp Nhóm — MacroMate (MoMo Tech Contest 2026)

> Tài liệu dành cho 3 thành viên: **ductdadamn**, **Zam**, **Zang**.
> Mục tiêu chung: Hoàn thiện sản phẩm, test thực địa siêu thị, quay video & chốt toàn bộ 5 deliverables trước **18:00 ngày 03/12/2026**.

---

## 1. Cài đặt môi trường trong 2 phút (Cho Zam & Zang)

```bash
# 1. Clone repo về máy
git clone <URL_REPO_GITHUB>
cd momo_chan

# 2. Cài đặt thư viện
npm install

# 3. Tạo file biến môi trường local (KHÔNG commit file này)
cp .env.example .env.local
# Mở .env.local và dán GEMINI_API_KEY (nhắn trưởng nhóm hoặc lấy free key trên Google AI Studio)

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
  * `feat/zam-<ten-tinh-nang>` (VD: `feat/zam-ui-polish`)
  * `feat/zang-<ten-tinh-nang>` (VD: `feat/zang-demo-images`)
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
| **ductdadamn** | Core, AI Pipeline & Deploy | Quản lý Gemini failover & benchmark ngành hàng VN, cấu hình Vercel + biến môi trường, review PR, kiểm soát tiến độ `AGENT.md`. |
| **Zam** | Mobile UX & Test Thực địa | Chuốt giao diện 1 ngón tay trên điện thoại thật, mang ra WinMart/BHX/Aeon test quét nhãn phụ & tem giá 4G, quay footage dựng **Video Demo <= 3 phút**. |
| **Zang** | Pitch Deck, Tài liệu & QA | Thiết kế **Slide PDF <= 10 trang** (*cố định luôn cho Chung kết 11/12!*), viết **PDF Hướng dẫn 1 trang A4**, đóng gói `.zip` mã nguồn + QA độc lập toàn bộ luồng như Ban Giám khảo. |

---

## 4. Checklist Trước Khi Nộp Bài (03/12/2026)

- [ ] Link Vercel công khai chạy ổn định trên cả điện thoại và laptop (không lỗi 500/504).
- [ ] `npm test && npm run typecheck && npm run build` pass 100% ở nhánh `main`.
- [ ] Đủ 5 deliverables: Live URL, PDF Hướng dẫn 1 trang A4, Source `.zip` (không chứa `node_modules`, `.next`, `.env.local`), Slide PDF <= 10 trang, Video MP4 <= 3 phút.
