# AGENT.md — MacroMate (MoMo Tech Contest 2026 Blueprint)

> **Tài liệu thiết kế sản phẩm, kiến trúc kỹ thuật và quy ước phát triển chính thức cho dự án MacroMate.**
> Mọi kỹ sư và AI coding agent tham gia phát triển repository này **bắt buộc** tuân thủ các quyết định kiến trúc, công thức toán học, schema dữ liệu và phạm vi MVP được chốt trong tài liệu này.

---

## 1. Tổng quan Dự án & Bối cảnh Cuộc thi (MoMo Tech Contest 2026)

* **Tên sản phẩm:** **MacroMate** — *Trợ lý Đi Chợ & Soi Giá Trị Dinh Dưỡng trong 3 giây (MoMo Smart Grocery Mini-App Concept)*
* **Cuộc thi:** MoMo Tech Contest 2026 (`techday.momo.vn`)
* **Chủ đề chính:** *"Imagine the Future Workspace (Human Centered. AI Powered)"*
* **Nhánh dự thi:** **Trợ lý AI (AI Assistant)** — kết hợp **Trợ lý Mua sắm** và **Trợ lý Tài chính Cá nhân** (tối ưu chi tiêu dinh dưỡng ngay tại kệ hàng siêu thị/chợ Việt Nam).
* **Mốc thời gian bắt buộc:**
  * Hiện tại: `25/11/2026`
  * Đóng đăng ký & hạn hỏi đáp đề thi: `23:59:59 ngày 27/11/2026`
  * **Hạn chót nộp bài Vòng Sơ khảo:** **23:59:59 ngày 03/12/2026**
  * Công bố Chung kết: `08/12/2026`
  * Chung kết & Trao giải trực tiếp tại TP.HCM: `11/12/2026`

### 5 Deliverables Bắt Buộc Khi Nộp Bài (03/12/2026)
1. **Sản phẩm trực tuyến (Live Web App):** Link URL truy cập công khai, Ban Giám khảo (BGK) tự dùng thử độc lập không cần cài app hay chạy máy local, không bắt đăng ký tài khoản phức tạp.
2. **Tài liệu hướng dẫn sử dụng:** Tối đa **1 trang A4** (PDF) chứa link sản phẩm + hướng dẫn nhanh các luồng test cho BGK.
3. **Mã nguồn (`.zip`):** Toàn bộ source code kèm `README.md` hướng dẫn chạy local, liệt kê tech stack và khai báo minh bạch các công cụ AI / thư viện bên thứ ba đã dùng.
4. **Slide thuyết trình (PDF tối đa 10 trang):** **Cố định luôn cho Vòng Chung kết, KHÔNG được sửa lại sau 03/12.**
5. **Video giới thiệu (MP4 tối đa 3 phút):** Quay cảnh sản phẩm chạy thực tế (nên kết hợp quay thực địa tại siêu thị VN + luồng Compare/Ví đi chợ trên màn hình).

### Đối Chiếu 3 Tiêu Chí Chấm Điểm Của BGK (Điều 18)
| Tiêu chí | Cách MacroMate ghi điểm tối đa |
| :--- | :--- |
| **1. Sáng tạo** | Né thị trường đếm calo bão hòa; giải quyết nỗi đau thực tế tại siêu thị/chợ VN: chuẩn hóa nhãn dinh dưỡng lộn xộn + tem giá khuyến mãi thành **Hero Metrics (`đ/10g Protein`, `Protein Density`, `Hạng P/P`)** + cảnh báo **"Bẫy Marketing" (Nutri-Trap)**. |
| **2. Chất lượng & Hoàn thiện** | Mobile-first Web App (PWA) mượt trên 4G, nén ảnh `< 350KB` trước khi gọi AI (`< 2.5s`), xử lý số học 100% deterministic bằng TypeScript, và có **Kệ Hàng Mẫu 1-Click** để BGK ngồi bàn làm việc test ngay lập tức. |
| **3. Tiềm năng tác động** | Kết hợp lõi Gymer sắc bén với 3 **Persona Modes** (*Gym*, *Sinh viên tiết kiệm*, *Eat Clean/Ít đường*) + lớp vỏ **MoMo Grocery Pocket (Ví Đi Chợ Tuần)** — mở rộng từ ngách thể thao ra hàng chục triệu người đi siêu thị trong hệ sinh thái MoMo. |

---

## 2. Định vị Sản phẩm & Hệ Sinh Thái (Kết hợp Phương án 1 + Phương án 3)

### 2.1. Lõi Giá Trị (Core Value Proposition)
> **"Trợ lý ra quyết định tại kệ hàng trong 3 giây"** — thay vì bắt người dùng tự nhân chia *"khẩu phần × số lần dùng ÷ giá khuyến mãi"*, MacroMate biến 1–3 tấm ảnh (hoặc 1 ảnh + gõ giá 1 giây) thành quyết định mua sắm có căn cứ dinh dưỡng và kinh tế rõ ràng nhất.

### 2.2. 3 Chế Độ Người Dùng (Persona Modes) — Chuyển đổi 1-chạm
Cho phép đổi chế độ ngay trên thanh điều hướng hoặc trên từng thẻ kết quả để thay đổi trọng số chấm điểm và lời khuyên của AI:
1. **`gym` (Tăng Cơ Tối Ưu):**
   * Ưu tiên hàng đầu: `cost_per_10g_protein` thấp nhất + `protein_density_pct` cao nhất.
   * Ngưỡng lý tưởng: `protein_density_pct >= 50%` (nguồn đạm nạc tốt).
2. **`student` (Sinh Viên Tiết Kiệm Đủ Chất):**
   * Cân bằng giữa `cost_per_10g_protein` và hiệu quả năng lượng sạch (`VNĐ / 500 kcal` không rỗng).
   * Tích cực gợi ý món thay thế rẻ hơn từ danh mục chợ/đồ thô (trứng, đậu phụ, ức gà, sữa đậu nành không đường).
3. **`eat_clean` (Eat Clean & Kiểm Soát Đường/Mỡ):**
   * Phạt nặng điểm P/P nếu `sugar_per_100g` cao hoặc năng lượng chủ yếu đến từ đường/chất béo bão hòa.
   * Làm nổi bật cảnh báo đường ẩn và chất béo chuyển hóa/bão hòa trên bao bì.

### 2.3. Lớp Vỏ Hệ Sinh Thái MoMo (Lightweight Mini-App Concept)
Để tạo liên kết tự nhiên với hệ sinh thái Fintech của MoMo mà **không làm phình phạm vi code**:
* **Header "Ví Đi Chợ Tuần (MoMo Grocery Pocket)":**
  * Hiển thị thanh tiến độ kép: **Ngân sách tuần đã dùng** (mặc định `600.000đ`) và **Tổng Đạm tuần đã gom** (mặc định `840g Protein`, tương đương `120g/ngày`).
  * Hiển thị con số **"Đã tiết kiệm được"** (tính bằng chênh lệch giá giữa món đã chọn và mức trung vị `p50` cùng ngành hàng hoặc món thua cuộc trong Compare Mode).
* **Hành động "Chốt bỏ giỏ" (`Add to Grocery Pocket`):**
  * Lưu hoàn toàn ở client (`Zustand` + `localStorage`), không cần backend payment phức tạp.
  * Kèm modal/drawer **"Tóm tắt Giỏ Đi Chợ & Chi Tiêu Tuần"**: cho phép xóa/tăng giảm số lượng và xem thẻ mô phỏng *Đề xuất thanh toán nhanh qua Ví MoMo* (chỉ là UI mockup để kể câu chuyện sản phẩm, tuyệt đối không làm luồng thanh toán thật).

---

## 3. Phạm vi Tính năng MVP Chính thức (Strict MVP Scope)

> **Quy tắc sắt:** Chỉ xây dựng 3 module cốt lõi dưới đây để đảm bảo chất lượng hoàn thiện cao nhất trước `03/12/2026`. Không mở rộng sang mạng xã hội, đăng nhập phức tạp, hay đếm calo nhật ký ăn uống hằng ngày.

### Module 1: Smart Dual-Scan, Quick Price & Chợ Tươi Sống
1. **Luồng Quét Linh Hoạt (1–3 ảnh + Nhập giá siêu tốc):**
   * Người dùng có thể tải/chụp **1 đến 3 ảnh** trong cùng một phiên (VD: Ảnh 1 = Bảng thành phần dinh dưỡng mặt sau; Ảnh 2 = Tem giá siêu thị có ghi khuyến mãi; Ảnh 3 = Mặt trước bao bì có khối lượng tịnh).
   * **Quick Price Input:** Bàn phím số nhanh hoặc chip giá gợi ý (`15k`, `25k`, `35k`, `50k`...) + nút chọn nhanh khuyến mãi:
     * `Giá thường` (`single_price`)
     * `Giá khuyến mãi` (`promo_price`)
     * `Mua X tặng Y` (`buy_x_get_y`, VD: Mua 2 tặng 1, Mua 1 tặng 1)
   * Nếu người dùng nhập giá bằng tay, bỏ qua yêu cầu chụp ảnh tem giá; nếu đã chụp ảnh tem giá, AI tự bóc giá gốc/giá KM và điền sẵn để người dùng xác nhận/sửa trong 1 chạm.
2. **Cơ chế "1-Tap Missing Info Chips" (Giải quyết nhãn VN thiếu nhất quán):**
   * Nhiều nhãn VN chỉ ghi dinh dưỡng *"trên 100g"* hoặc *"trên 100ml"* mà không ghi tổng khối lượng trên cùng mặt nhãn.
   * Khi `total_net_amount` bị thiếu hoặc độ tin cậy thấp, UI **không chặn người dùng** mà hiển thị các chip quy cách phổ biến do AI gợi ý theo đúng loại sản phẩm (VD: hộp sữa -> `180ml`, `220ml`, `Lốc 4×180ml`, `1000ml`; gói thịt/đậu -> `200g`, `300g`, `500g`, `1kg`) + ô nhập tay nhỏ gọn.
   * Chạm vào chip -> **tính lại toàn bộ Hero Metrics tức thì (`0ms`) ở phía client** mà không gọi lại Gemini API.
3. **Danh mục Thực phẩm Tươi sống Chợ Việt Nam (~25–30 món chuẩn, không cần nhãn):**
   * Giải quyết bài toán đi chợ / quầy thịt cá không có bảng dinh dưỡng: *Ức gà phi lê, Đùi gà bỏ da, Trứng gà công nghiệp, Trứng vịt, Thịt thăn heo, Thịt bò nạc, Cá basa phi lê, Cá hồi, Tôm sú, Đậu phụ trắng, Đậu hũ non, Lạc (đậu phộng), Sữa đậu nành chợ...*
   * Dữ liệu lấy từ **Bảng Thành phần Thực phẩm Việt Nam (Viện Dinh dưỡng Quốc gia)**.
   * UX: Chọn món -> gõ giá theo đơn vị quen thuộc (`đ/kg` hoặc `đ/chục quả` hoặc `đ/bìa`) -> ra ngay Hero Metrics và có thể đem đi **Compare Mode** đối đầu với đồ đóng gói siêu thị (VD: so sánh `Ức gà 70k/kg` vs `Xúc xích ức gà đóng gói`).

### Module 2: Compare Mode (So Kèo Đối Đầu 2–3 Món Trên Kệ)
* Cho phép chọn **2 đến 3 sản phẩm** (từ lịch sử vừa quét, bấm quét thêm món mới ngay tại chỗ, chọn từ Kệ mẫu BGK, hoặc chọn từ Chợ tươi sống).
* Bảng so sánh đối đầu trực diện trên màn hình mobile (tránh bảng quá nhiều cột gây vỡ layout, dùng card song song hoặc bảng 3 chỉ số chính):
  1. `VNĐ / 10g Protein` (kèm thanh bar trực quan).
  2. `Protein Density (%)` & `Đường / 100g(ml)` (đánh dấu cảnh báo nếu đường cao).
  3. `Hạng P/P (S/A/B/C/D)` theo Persona Mode đang chọn.
* **3 Huy hiệu Vinh danh Tự động (Deterministic Badges):**
  * **Vua Kinh Tế:** Món có `cost_per_10g_protein` thấp nhất.
  * **Vua Đạm Sạch:** Món có `protein_density_pct` cao nhất (và đường thấp nhất nếu hòa).
  * **Chốt Kèo Tối Ưu:** Món đạt tổng điểm cao nhất theo `PersonaMode` hiện tại, kèm câu kết luận quy đổi theo tháng: *"Chọn Món A thay vì Món B giúp bạn tiết kiệm ~XXX.000đ/tháng để nạp cùng lượng Đạm"*.

### Module 3: Kệ Hàng Mẫu 1-Click cho BGK (Judge Demo Mode) & MoMo Pocket
* **Kệ Hàng Mẫu 1-Click ngay trên Trang chủ & Compare:**
  Cài sẵn **4 kịch bản kinh điển tại siêu thị Việt Nam** (dùng ảnh/thumbnail minh họa thật hoặc SVG mockup sắc nét + dữ liệu trích xuất chuẩn xác cho phép trải nghiệm tức thì `0ms`, đồng thời có nút *"Phân tích lại bằng Live Gemini AI"* nếu BGK muốn kiểm chứng AI thật):
  1. **Kèo Sữa Chua:** *Sữa chua Hy Lạp Ít Đường* vs *Sữa chua uống men sống "Giàu dinh dưỡng"* (lật tẩy bẫy đường cao + đắt gấp 3 lần cho mỗi 10g đạm).
  2. **Bẫy Nhãn Phụ Hàng Nhập Khẩu:** *Thanh Protein Bar nhập khẩu* (nhãn phụ dán đè, ghi theo khẩu phần `45g` nhưng gói có `2 khẩu phần`, chữ `High Protein` to nhưng đường cao).
  3. **Kèo Tem Giá Khuyến Mãi WinMart:** *Sữa đậu nành không đường (Lốc 4×180ml — Mua 2 tặng 1)* vs *Sữa tươi tiệt trùng*.
  4. **Kèo Chợ vs Siêu Thị:** *Ức gà tươi chợ (75.000đ/kg)* vs *Xúc xích ức gà ăn liền siêu thị*.

---

## 4. Nguyên tắc Kiến trúc Vàng & Công thức Toán học Chuẩn hóa

### 4.1. Nguyên tắc Vàng: `"AI Extracts, TypeScript Calculates"`
* **Gemini Flash AI (`gemini-3.5-flash-lite` → `3.6-flash` → `3.8-flash`) CHỈ làm 4 việc:**
  1. Trích xuất con số thô trên nhãn dinh dưỡng (`nutrition_basis`, `serving_size`, `calories`, `protein_g`, `carbs_g`, `sugar_g`, `fat_g`, `saturated_fat_g`, `sodium_mg`, `net_amount`, `pack_count`) và tem giá (`raw_price_vnd`, `promo_type`, `buy_x`, `get_y`). Nếu nhãn không ghi tách riêng dòng Đường, bắt buộc trả `sugar_g: null` (UI hiển thị `Không ghi`, không tự điền `0g`).
  2. Phân loại đúng `category_id` trong 10 ngành hàng chuẩn của MacroMate.
  3. Đề xuất mảng `common_pack_options` hợp lý nếu thiếu khối lượng tịnh.
  4. Tạo nhận xét định tính tiếng Việt sắc bén (`nutri_trap_warning`, `marketing_claims_check`, `summary_verdict`).
* **TypeScript thuần (`src/lib/nutrition-math.ts`) thực thi 100% các phép tính:**
  * Không bao giờ để LLM tự cộng trừ nhân chia giá tiền hay gram đạm.
  * Toàn bộ hàm tính toán phải là **pure functions**, có bộ **Unit Test (Vitest)** đầy đủ cho mọi edge case (nhãn 100g vs 1 khẩu phần, mua 2 tặng 1, thiếu khối lượng tịnh, protein = 0).
  * Khi người dùng đổi giá, bật khuyến mãi hoặc chạm chip đổi dung tích, UI cập nhật **0ms** ở client.

### 4.2. Công thức Toán học Chuẩn hóa (Canonical Formulas)

#### A. Chuẩn hóa Khối lượng & Hệ số Nhân (`scale`)
* Đầu vào quy cách:
  * `unit_net_amount`: Khối lượng/thể tích 1 đơn vị (g hoặc ml), từ AI hoặc người dùng chọn chip.
  * `pack_count`: Số đơn vị trong lốc/gói (mặc định `1`; nếu là lốc 4 hộp thì `pack_count = 4`).
  * `total_net_amount = unit_net_amount * pack_count`.
* Tính hệ số nhân `scale` từ `nutrition_basis` (mức tham chiếu mà bảng dinh dưỡng in):
  * Nếu `nutrition_basis === "per_100g"` hoặc `"per_100ml"`:
    $$scale = \frac{total\_net\_amount}{100}$$
  * Nếu `nutrition_basis === "per_serving"`:
    * Nếu biết rõ `servings_per_pack` (số khẩu phần trong 1 gói/hộp):
      $$scale = servings\_per\_pack \times pack\_count$$
    * Ngược lại, nếu biết `serving_size_amount > 0`:
      $$scale = \frac{total\_net\_amount}{serving\_size\_amount}$$
    * Nếu cả hai đều thiếu, fallback an toàn `scale = pack_count` và gắn cờ `needs_pack_confirmation = true`.
  * Nếu `nutrition_basis === "per_package"` (tính trên cả 1 gói/hộp):
    $$scale = pack\_count$$

#### B. Tổng Dinh Dưỡng Thực Tế Trên Cả Lần Mua
Với từng chỉ số dinh dưỡng $M \in \{\text{calories}, \text{protein\_g}, \text{carbs\_g}, \text{sugar\_g}, \text{fat\_g}, \text{saturated\_fat\_g}\}$:
$$total\_M = M_{basis} \times scale$$
Làm tròn `1` chữ số thập phân khi hiển thị (riêng `total_calories` làm tròn số nguyên).

#### C. Giá Hiệu Dụng (`effective_price_vnd`)
* `single_price` hoặc `promo_price`: `effective_price_vnd = input_price_vnd` (giá trả cho 1 lần chốt đơn vị/lốc đang xét).
* `buy_x_get_y` (khi `input_price_vnd` là giá 1 đơn vị/lốc, mua `X` tặng `Y`, với `X >= 1, Y >= 1`):
  $$effective\_price\_vnd = \text{round}\left(\frac{input\_price\_vnd \times X}{X + Y}\right)$$
  *(Lưu ý UI: luôn chú thích rõ "Giá hiệu dụng sau KM Mua X tặng Y là ...đ/món" để tránh hiểu nhầm).*

#### D. 3 Hero Metrics
1. **Chi phí / 10g Protein (`cost_per_10g_protein`):**
   * Nếu `total_protein_g >= 0.5`:
     $$cost\_per\_10g\_protein = \text{round}\left(\frac{effective\_price\_vnd}{total\_protein\_g} \times 10\right)$$
   * Nếu `total_protein_g < 0.5`: gán `null` (hiển thị `"Không đáng kể / > 999k"` và auto hạng `D` ở chế độ Gym).
2. **Mật độ Protein (`protein_density_pct`):**
   * Tỷ lệ % Calo đến từ Protein ($1\text{g Protein} = 4\text{ kcal}$):
     $$protein\_density\_pct = \begin{cases} \min\left(100, \text{round}\left(\frac{protein\_per\_basis \times 4}{calories\_per\_basis} \times 100\right)\right) & \text{nếu } calories\_per\_basis > 0 \\ 0 & \text{nếu } calories\_per\_basis \le 0 \end{cases}$$
   * Ngưỡng diễn giải:
     * `>= 50%`: Đạm nạc xuất sắc (*Lean Protein Powerhouse*)
     * `25% – 49%`: Nguồn đạm khá tốt / Cân bằng
     * `< 25%`: Năng lượng hỗn hợp / nhiều Carb hoặc Fat
3. **Chỉ số Phụ cho Chế độ Eat Clean & Sinh viên:**
   * `sugar_ratio_pct` (% calo từ đường, $1\text{g Sugar} = 4\text{ kcal}$):
     $$sugar\_ratio\_pct = calories\_per\_basis > 0 ? \min\left(100, \text{round}\left(\frac{sugar\_per\_basis \times 4}{calories\_per\_basis} \times 100\right)\right) : 0$$
   * `cost_per_500kcal`:
     $$cost\_per\_500kcal = total\_calories \ge 50 ? \text{round}\left(\frac{effective\_price\_vnd}{total\_calories} \times 500\right) : null$$

#### E. Hệ thống Chấm Hạng P/P (`S` | `A` | `B` | `C` | `D`) theo Ngành Hàng & Persona
* Mỗi sản phẩm được map vào 1 trong **10 `category_id` chuẩn siêu thị VN** trong `src/data/category-benchmarks.ts` (kèm ngưỡng phân vị `p20`, `p40`, `p60`, `p80` của `cost_per_10g_protein` dựa trên khảo sát giá thực tế tại WinMart / Bách Hóa Xanh / Aeon / Chợ VN):
  1. `milk_yogurt` (Sữa & Sữa chua)
  2. `meat_poultry_fish` (Thịt, Cá, Hải sản tươi/đóng gói)
  3. `eggs_tofu_plant` (Trứng, Đậu phụ, Đạm thực vật)
  4. `processed_meat` (Xúc xích, Giò chả, Thịt nguội)
  5. `protein_snacks_bars` (Bánh protein, Ngũ cốc, Snack ăn kiêng)
  6. `supplements_whey` (Whey, Sữa đạm thể thao RTD)
  7. `seafood_canned` (Cá hộp, Đồ hộp tiện lợi)
  8. `nuts_seeds` (Các loại hạt, Bơ đậu phộng)
  9. `beverages_sweet` (Nước giải khát, Trà sữa, Nước tăng lực)
  10. `other_packaged` (Thực phẩm đóng gói khác)
* **Quy tắc chấm điểm nền (Base Grade theo `cost_per_10g_protein` so với `category_benchmarks`):**
  * `<= p20` -> `4 điểm (A)` (nếu `<= p20 * 0.75` và `protein_density_pct >= 50%` -> nâng lên **`S`**)
  * `<= p40` -> `3 điểm (B)`
  * `<= p60` -> `2 điểm (C)`
  * `> p60` -> `1 điểm (D)`
* **Điều chỉnh theo Persona Mode:**
  * `gym`: Thưởng `+1 bậc` (tối đa `S`) nếu `protein_density_pct >= 55%`; Phạt `-1 bậc` nếu `protein_density_pct < 15%`.
  * `student`: Nếu `cost_per_10g_protein <= 5.000đ` hoặc `cost_per_500kcal <= 10.000đ` (mà `sugar_ratio_pct < 30%`) -> thưởng `+1 bậc`.
  * `eat_clean`: Phạt `-1 bậc` nếu `sugar_ratio_pct >= 25%` hoặc `sugar_per_100g >= 12g`; Phạt thêm `-1 bậc` nếu `sugar_ratio_pct >= 45%` (vạch trần bẫy "ít béo nhưng nhiều đường").

---

## 5. Tech Stack, Xử lý Ảnh & JSON Schema

### 5.1. Tech Stack Chính thức
* **Framework:** Next.js 15+ (App Router, TypeScript `strict: true`).
* **Styling & UI:** Tailwind CSS + `shadcn/ui` + `lucide-react`. Thiết kế **Mobile-First** (tối ưu khung `max-w-md mx-auto` có responsive tốt trên desktop cho BGK chấm bài, tông màu lấy cảm hứng năng động & tin cậy, có badge nhận diện *MoMo Grocery Pocket*).
* **State Management:** `zustand` kết hợp middleware `persist` lưu vào `localStorage` (lưu `personaMode`, `scanHistory`, `compareIds`, `pocketItems`, `weeklyBudgetVnd`, `weeklyProteinGoalG`).
* **AI SDK:** `@google/genai` (chính thức từ Google), chuỗi failover đa model **`gemini-3.5-flash-lite` → `gemini-3.6-flash` → `gemini-3.8-flash`**, dùng `ThinkingLevel.LOW`, `responseMimeType: "application/json"` + `responseSchema` để ép Structured Output chuẩn xác và tối ưu tốc độ (~`3.6s`).
* **Validation & Testing:** `zod` (validate input API & response từ Gemini) + `vitest` (17/17 unit test pass cho `nutrition-math.ts` & `compare-engine.ts`).
* **Deployment:** Vercel (kèm `GEMINI_API_KEY` trong Environment Variables, `maxDuration = 60` cho `/api/scan`; tuyệt đối không lộ key ra client bundle).

### 5.2. Xử lý Ảnh Bắt Buộc Phía Client (`src/lib/image-compress.ts`)
> **Ràng buộc hạ tầng cực kỳ quan trọng:** Camera điện thoại hiện đại chụp ảnh nặng `4MB–10MB`. Vercel Serverless Functions giới hạn body payload tối đa `4.5MB`. Hơn nữa, người dùng trong siêu thị thường dùng mạng 4G chập chờn.

* **Quy chuẩn bắt buộc trước khi gọi `POST /api/scan`:**
  1. Dùng HTML5 `<canvas>` (hoặc `createImageBitmap`) resize mỗi ảnh về cạnh dài tối đa **`1280px`** (giữ nguyên tỷ lệ, vừa đủ sắc nét để đọc chữ nhỏ trên nhãn phụ tiếng Việt).
  2. Xuất ra `image/jpeg` với quality **`0.82`** (dung lượng mỗi ảnh sau nén chỉ còn khoảng **`150KB – 350KB`**).
  3. Tổng payload cho 3 ảnh gửi lên `/api/scan` luôn `< 1.2MB`, đảm bảo vượt giới hạn Vercel an toàn và phản hồi AI dưới `2.5 giây`.
  4. Hỗ trợ đọc hướng EXIF (tránh xoay ngược ảnh trên iOS Safari) bằng `createImageBitmap` mặc định của trình duyệt hiện đại.

### 5.3. Đặc tả JSON Schema Đầu ra Từ Gemini (`ScanExtractionResult`)

```ts
export type NutritionBasis =
  | "per_100g"
  | "per_100ml"
  | "per_serving"
  | "per_package";

export type CategoryId =
  | "milk_yogurt"
  | "meat_poultry_fish"
  | "eggs_tofu_plant"
  | "processed_meat"
  | "protein_snacks_bars"
  | "supplements_whey"
  | "seafood_canned"
  | "nuts_seeds"
  | "beverages_sweet"
  | "other_packaged";

export type PromoType = "single_price" | "promo_price" | "buy_x_get_y";

export interface PackOption {
  label: string;        // VD: "Hộp 180ml", "Lốc 4 hộp (720ml)"
  unit_net_amount: number;
  unit_type: "g" | "ml";
  pack_count: number;
}

export interface ScanExtractionResult {
  product_name: string;             // Tên sản phẩm tiếng Việt ngắn gọn, rõ ràng
  brand: string | null;             // Thương hiệu nếu nhận diện được
  category_id: CategoryId;          // 1 trong 10 ngành hàng chuẩn
  confidence: "high" | "medium" | "low";

  // Giá từ tem giá (nếu có trong ảnh)
  price_extracted: {
    found_in_image: boolean;
    raw_price_vnd: number | null;
    promo_type: PromoType;
    buy_x: number | null;           // VD: Mua 2 tặng 1 -> buy_x = 2, get_y = 1
    get_y: number | null;
    price_note: string | null;      // VD: "Giá thành viên WinMart", "Mua 2 tặng 1"
  };

  // Quy cách đóng gói
  packaging: {
    unit_net_amount: number | null; // Khối lượng/thể tích 1 đơn vị (g hoặc ml)
    unit_type: "g" | "ml";
    pack_count: number;             // Mặc định 1, nếu là lốc 4 hộp -> 4
    needs_pack_confirmation: boolean; // true nếu không thấy khối lượng tịnh trên ảnh
    common_pack_options: PackOption[]; // 3-4 gợi ý chạm 1 lần cho user
  };

  // Bảng giá trị dinh dưỡng thô (đúng theo cột in trên nhãn)
  nutrition_raw: {
    basis: NutritionBasis;
    serving_size_amount: number | null; // VD: 30 (g/ml) nếu basis là per_serving
    servings_per_pack: number | null;   // VD: 2 khẩu phần/gói nếu ghi rõ
    calories: number;
    protein_g: number;
    carbs_g: number;
    sugar_g: number | null;
    fat_g: number;
    saturated_fat_g: number | null;
    sodium_mg: number | null;
  };

  // Phân tích định tính & phát hiện bẫy marketing bằng tiếng Việt
  ai_insights: {
    marketing_claims_detected: string[]; // VD: ["In chữ 'High Protein'", "Không béo"]
    nutri_trap_warning: string | null;   // Cảnh báo sắc bén nếu có bẫy đường/khẩu phần nhỏ
    short_verdict: string;               // 1 câu tóm tắt thực dụng tại kệ hàng
    healthy_swap_tip: string | null;     // Gợi ý đổi món rẻ/sạch hơn cùng nhu cầu
  };
}
```

---

## 6. Cấu trúc Thư mục Dự án Đề xuất

```text
momo_chan/
├── AGENT.md                          # Tài liệu kiến trúc & quy ước (file này)
├── CONTRIBUTING.md                   # Quy ước Git PR & phân công Viet, Zam, Zang
├── README.md                         # Hướng dẫn cài đặt (macOS/Linux/Windows), Vercel & khai báo AI
├── package.json
├── next.config.ts
├── vitest.config.ts
├── .env.example                      # GEMINI_API_KEY=...
├── scripts/
│   └── sync-mobile-core.mjs          # Đồng bộ lõi TypeScript sang mobile/src/core/
├── public/
│   ├── icon.svg                      # App icon cho PWA
│   └── manifest.webmanifest          # Cấu hình cài đặt PWA standalone trên iOS/Android
├── mobile/                           # Ứng dụng Expo (React Native + TypeScript) dùng chung API Vercel
│   ├── App.tsx                       # Entry app với SafeArea + Header + 3 tab (Quét Kệ / So Kèo / Ví)
│   ├── app.json & eas.json           # Cấu hình quyền Camera/Ảnh & build .apk Android
│   └── src/                          # core/ (synced), api/, store/, screens/
└── src/
    ├── app/
    │   ├── layout.tsx                # Mobile-first shell + Bottom Nav + MoMo Pocket Header
    │   ├── page.tsx                  # Trang chính: Quét Kép / Tải ảnh / Kệ mẫu 1-Click / Chợ Tươi Sống
    │   ├── compare/page.tsx          # Compare Mode: So kèo đối đầu 2-3 sản phẩm
    │   ├── pocket/page.tsx           # Ví Đi Chợ Tuần (MoMo Grocery Pocket) & Lịch sử quét
    │   └── api/
    │       └── scan/route.ts         # POST: Nhận ảnh đã nén -> Gọi Gemini Failover Structured Output (maxDuration=60)
    ├── types/
    │   └── macromate.ts              # Toàn bộ TypeScript interfaces & Zod schemas
    ├── data/
    │   ├── category-benchmarks.ts    # Ngưỡng p20/p40/p60/p80 cho 10 ngành hàng siêu thị VN
    │   ├── fresh-foods-vn.ts         # ~25-30 thực phẩm tươi sống chợ VN (nguồn Viện Dinh dưỡng)
    │   └── judge-demo-items.ts       # 4 kịch bản Kệ Hàng Mẫu 1-Click cho BGK test ngay
    ├── lib/
    │   ├── nutrition-math.ts         # Pure functions: scale, effectivePrice, Hero Metrics, Grade S-D
    │   ├── nutrition-math.test.ts    # Bộ Vitest kiểm thử đầy đủ mọi edge case
    │   ├── compare-engine.ts         # Xác định Vua Kinh Tế, Vua Đạm Sạch, Chốt Kèo & tiết kiệm tháng
    │   ├── gemini-scanner.ts         # Prompt engineering tiếng Việt + responseSchema + Failover 3.5-lite/3.6/3.8
    │   └── image-compress.ts         # Client-side resize <=1280px & JPEG compression (<350KB)
    ├── store/
    │   └── use-macromate-store.ts    # Zustand store (persisted localStorage)
    └── components/
        ├── momo-pocket-bar.tsx       # Thanh Ví Đi Chợ Tuần + chuyển Persona Mode 1-chạm
        ├── scanner-workspace.tsx     # Multi-photo upload/camera + Quick Price Numpad + Promo toggles
        ├── analysis-result-card.tsx  # Hiển thị 3 Hero Metrics + 1-Tap Pack Chips + Nutri-Trap Alert
        ├── fresh-food-picker.tsx     # Chọn đồ tươi sống chợ VN + nhập giá/kg
        ├── judge-demo-shelf.tsx      # 4 kịch bản mẫu 1-Click cho BGK
        └── compare-board.tsx         # Bảng so kèo đối đầu 2-3 món + huy hiệu vinh danh
```

---

## 7. Quy ước An toàn, Ổn định & Xử lý Rủi ro khi BGK Chấm Thi

1. **Bảo mật API Key:** `GEMINI_API_KEY` chỉ đọc trong `src/app/api/scan/route.ts` (Server-side). Không bao giờ dùng prefix `NEXT_PUBLIC_` cho API key.
2. **Bảo vệ Rate Limit & Lỗi mạng:**
   * Giới hạn tối đa `3 ảnh/lượt` và validate kích thước request `< 2MB` ở API route.
   * Có timeout hợp lý và thông báo lỗi thân thiện bằng tiếng Việt (kèm nút "Thử lại" hoặc "Nhập nhanh thông số").
   * Nếu Gemini API gặp lỗi parse hoặc quá tải tạm thời, tự động retry `1 lần` với backoff ngắn trước khi báo lỗi.
3. **Trải nghiệm BGK không cần thiết bị thật (Zero-Friction Evaluation):**
   * Toàn bộ 4 kịch bản mẫu trong `judge-demo-items.ts` có sẵn kết quả trích xuất chính xác (và hiển thị ảnh nhãn/tem giá mẫu trực quan) để BGK bấm là chạy được ngay lập tức cả luồng **Scan -> Đổi Chip Dung Tích -> Sửa Giá -> So Kèo Compare -> Chốt vào Ví Đi Chợ Tuần**, kể cả khi mạng công ty chặn hoặc hết quota.
   * Đồng thời luôn hiển thị rõ nút **"Chụp / Tải ảnh thật của bạn"** và **"Phân tích lại qua Live Gemini AI"** để chứng minh năng lực AI thực tế.
4. **Quy tắc Code Quality:**
   * Mọi hàm tính toán dinh dưỡng và so sánh phải là pure functions trong `src/lib/`.
   * Không duplicate logic tính toán giữa UI card đơn và bảng Compare Mode — dùng chung 1 pipeline `computeProductMetrics(extraction, priceOverride, packOverride, personaMode)`.

---

## 8. Lộ trình Thực thi Nước rút 8 Ngày (25/11 -> 03/12/2026)

| Ngày | Mục tiêu chính | Đầu ra cụ thể |
| :--- | :--- | :--- |
| **Ngày 1 (25/11)** | ✅ Khởi tạo dự án & Core Math | Scaffold Next.js + Tailwind v4; viết `types`, `category-benchmarks.ts`, `fresh-foods-vn.ts`, `nutrition-math.ts` + **100% pass Vitest**. |
| **Ngày 2 (26/11)** | ✅ Gemini Failover & Deploy Vercel | Hoàn thiện `image-compress.ts`, `gemini-scanner.ts` (Failover `3.5-lite → 3.6 → 3.8`, `ThinkingLevel.LOW`), `/api/scan`, `hasSugarData`, repo GitHub + **deploy live lên Vercel thành công**. |
| **Ngày 3 (27/11)** | 🔄 Đăng ký đội thi & Dựng khung Pitch/Video | Hoàn tất khung Slide 10 trang + Video 3 phút; kiểm tra đăng ký đội thi trước `23:59` ngày 27/11; Zam & Zang bắt đầu chuốt UX và test thực địa. |
| **Ngày 4 (28/11)** | Compare Mode & MoMo Pocket Shell | Hoàn thiện `compare-board.tsx` (So kèo 2–3 món + huy hiệu), `momo-pocket-bar.tsx`, trang `/pocket` (Ví Đi Chợ Tuần + 3 Persona Modes). |
| **Ngày 5 (29/11)** | Judge Demo Mode & Chuốt UX Mobile | Tạo 4 bộ ảnh/kịch bản mẫu sắc nét cho `judge-demo-shelf.tsx`; tối ưu thao tác 1 ngón tay, tốc độ phản hồi, trạng thái loading sinh động. |
| **Ngày 6 (30/11)** | Test Thực địa Siêu thị & Quay Video | Mang điện thoại chạy bản Vercel ra WinMart/BHX/Aeon test thực tế bằng 4G; quay footage màn hình + cảnh cầm sản phẩm trên kệ để dựng **Video Demo <= 3 phút**. |
| **Ngày 7 (01/12)** | Hoàn thiện Slide 10 trang & Tài liệu 1 trang | Thiết kế **Slide PDF <= 10 trang** (nhớ: *không được sửa sau khi nộp, dùng luôn cho Chung kết 11/12!*); viết `README.md` + PDF Hướng dẫn sử dụng 1 trang A4; dựng xong Video MP4. |
| **Ngày 8 (02–03/12)** | Kiểm tra chéo & Nộp bài sớm | Nhờ người ngoài team mở link Vercel test độc lập từ đầu đến cuối; đóng gói `.zip` mã nguồn (nhớ loại `node_modules`, `.next`, `.env.local`); **nộp toàn bộ 5 deliverables trước 18:00 ngày 03/12/2026** để tránh nghẽn hệ thống giờ chót. |
