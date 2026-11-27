// AUTO-GENERATED from src/ via scripts/sync-mobile-core.mjs — DO NOT EDIT DIRECTLY.

import type { JudgeDemoScenario } from "../types/macromate";

const DEMO_TIME = "2026-11-26T08:00:00.000Z";

export const JUDGE_DEMO_SCENARIOS: JudgeDemoScenario[] = [
  {
    id: "yogurt-battle",
    titleVi: "Kèo Sữa Chua Siêu Thị",
    subtitleVi: "Sữa chua Hy Lạp Ít Đường vs Sữa chua uống men sống",
    badgeVi: "So kèo 2 món",
    mode: "compare",
    storyVi:
      "Hai sản phẩm đứng cạnh nhau trên kệ mát. Sữa chua uống nhìn có vẻ rẻ và tốt cho sức khỏe, nhưng khi quy đổi ra đồng/10g Protein và lượng đường ẩn thì chênh lệch gần 5 lần!",
    items: [
      {
        preview: {
          shelfTagTitle: "SỮA CHUA HY LẠP ÍT ĐƯỜNG 100G",
          shelfTagPrice: "24.000đ",
          shelfTagPromo: "Hộp 100g",
          nutritionLines: [
            "Khẩu phần: 1 hộp (100g)",
            "Năng lượng: 78 kcal",
            "Chất đạm (Protein): 9.2 g",
            "Đường tổng số: 3.8 g",
          ],
        },
        product: {
          id: "demo-greek-yogurt",
          source: "judge_demo",
          createdAt: DEMO_TIME,
          priceOverride: null,
          packOverride: null,
          extraction: {
            product_name: "Sữa chua Hy Lạp Ít Đường (Hộp 100g)",
            brand: "Greek Fresh VN",
            category_id: "milk_yogurt",
            confidence: "high",
            price_extracted: {
              found_in_image: true,
              raw_price_vnd: 24000,
              promo_type: "single_price",
              buy_x: null,
              get_y: null,
              price_note: "Giá niêm yết kệ mát",
            },
            packaging: {
              unit_net_amount: 100,
              unit_type: "g",
              pack_count: 1,
              needs_pack_confirmation: false,
              common_pack_options: [
                {
                  label: "Hộp lẻ 100g",
                  unit_net_amount: 100,
                  unit_type: "g",
                  pack_count: 1,
                },
                {
                  label: "Hộp lớn 400g",
                  unit_net_amount: 400,
                  unit_type: "g",
                  pack_count: 1,
                },
              ],
            },
            nutrition_raw: {
              basis: "per_100g",
              serving_size_amount: 100,
              servings_per_pack: 1,
              calories: 78,
              protein_g: 9.2,
              carbs_g: 5.0,
              sugar_g: 3.8,
              fat_g: 2.2,
              saturated_fat_g: 1.4,
              sodium_mg: 42,
            },
            ai_insights: {
              marketing_claims_detected: ["Ít đường", "Giàu đạm tự nhiên"],
              nutri_trap_warning: null,
              short_verdict:
                "Nguồn đạm sữa cực sạch: 47% calo đến từ Protein, đường thấp và dễ tiêu hóa.",
              healthy_swap_tip:
                "Mua hũ lớn 400g hoặc 500g thường giúp giảm thêm ~20% chi phí mỗi 10g đạm.",
            },
          },
        },
      },
      {
        preview: {
          shelfTagTitle: "SỮA CHUA UỐNG MEN SỐNG (LỐC 4×100ML)",
          shelfTagPrice: "28.000đ",
          shelfTagPromo: "Tiết kiệm gia đình",
          nutritionLines: [
            "Giá trị trên 100ml",
            "Năng lượng: 72 kcal",
            "Chất đạm: 1.2 g",
            "Đường: 13.5 g",
          ],
        },
        product: {
          id: "demo-yogurt-drink",
          source: "judge_demo",
          createdAt: DEMO_TIME,
          priceOverride: null,
          packOverride: null,
          extraction: {
            product_name: "Sữa chua uống men sống (Lốc 4×100ml)",
            brand: "ProBio Drink",
            category_id: "milk_yogurt",
            confidence: "high",
            price_extracted: {
              found_in_image: true,
              raw_price_vnd: 28000,
              promo_type: "single_price",
              buy_x: null,
              get_y: null,
              price_note: "Giá lốc 4 chai",
            },
            packaging: {
              unit_net_amount: 100,
              unit_type: "ml",
              pack_count: 4,
              needs_pack_confirmation: false,
              common_pack_options: [
                {
                  label: "Lốc 4×100ml",
                  unit_net_amount: 100,
                  unit_type: "ml",
                  pack_count: 4,
                },
                {
                  label: "Lốc 5×65ml",
                  unit_net_amount: 65,
                  unit_type: "ml",
                  pack_count: 5,
                },
              ],
            },
            nutrition_raw: {
              basis: "per_100ml",
              serving_size_amount: 100,
              servings_per_pack: 1,
              calories: 72,
              protein_g: 1.2,
              carbs_g: 15.8,
              sugar_g: 13.5,
              fat_g: 0.3,
              saturated_fat_g: 0.2,
              sodium_mg: 35,
            },
            ai_insights: {
              marketing_claims_detected: ["Ít béo 0.3%", "Lợi khuẩn mỗi ngày"],
              nutri_trap_warning:
                "Cảnh báo bẫy đường: Bao bì nhấn mạnh ít béo nhưng tới 75% calo đến từ đường (54g đường cho cả lốc). Lượng đạm cực thấp, đắt gấp ~2.2 lần sữa chua Hy Lạp tính trên 10g Protein.",
              short_verdict:
                "Thực chất là đồ uống có đường kèm men vi sinh, không phải nguồn nạp Protein.",
              healthy_swap_tip:
                "Đổi sang Sữa chua Hy Lạp hoặc Sữa chua không đường để giảm 70% lượng đường.",
            },
          },
        },
      },
    ],
  },
  {
    id: "protein-bar-trap",
    titleVi: "Bẫy Nhãn Phụ Hàng Nhập Khẩu",
    subtitleVi: "Thanh Protein Bar — ghi 1 khẩu phần nhưng gói có 2 khẩu phần!",
    badgeVi: "Thử Chip 1-Chạm",
    mode: "single",
    storyVi:
      "Tình huống điển hình tại siêu thị VN: nhãn phụ tiếng Việt in mờ, ghi dinh dưỡng theo 1 khẩu phần (45g) và không ghi rõ trọng lượng gói. Hãy bấm thử các Chip quy cách để thấy số liệu đổi 0ms!",
    items: [
      {
        preview: {
          shelfTagTitle: "MAX PRO PROTEIN BAR (NHẬP KHẨU)",
          shelfTagPrice: "65.000đ",
          shelfTagPromo: "HIGH PROTEIN • 2 SERVINGS",
          nutritionLines: [
            "Nhãn phụ: Trên 1 khẩu phần (45g)",
            "Năng lượng: 195 kcal | Đạm: 11 g",
            "Đường: 11 g | Trans Fat: 0g (có CBS & Shortening)",
            "*Chưa rõ 1 gói hay 2 thanh → cần chọn chip",
          ],
        },
        product: {
          id: "demo-protein-bar",
          source: "judge_demo",
          createdAt: DEMO_TIME,
          priceOverride: null,
          packOverride: null,
          extraction: {
            product_name: "Thanh Bánh Năng Lượng MAX PRO (Nhãn phụ)",
            brand: "MaxPro Import",
            category_id: "protein_snacks_bars",
            confidence: "medium",
            price_extracted: {
              found_in_image: true,
              raw_price_vnd: 65000,
              promo_type: "single_price",
              buy_x: null,
              get_y: null,
              price_note: "Giá quầy hàng nhập khẩu",
            },
            packaging: {
              unit_net_amount: 90,
              unit_type: "g",
              pack_count: 1,
              needs_pack_confirmation: true,
              common_pack_options: [
                {
                  label: "1 thanh lẻ (45g)",
                  unit_net_amount: 45,
                  unit_type: "g",
                  pack_count: 1,
                },
                {
                  label: "Gói đôi (90g = 2 khẩu phần)",
                  unit_net_amount: 90,
                  unit_type: "g",
                  pack_count: 1,
                },
                {
                  label: "Hộp 6 thanh (270g)",
                  unit_net_amount: 45,
                  unit_type: "g",
                  pack_count: 6,
                },
              ],
            },
            nutrition_raw: {
              basis: "per_serving",
              serving_size_amount: 45,
              servings_per_pack: 2,
              calories: 195,
              protein_g: 11,
              carbs_g: 21,
              sugar_g: 11,
              fat_g: 7.5,
              saturated_fat_g: 5.0,
              sodium_mg: 140,
            },
            ai_insights: {
              marketing_claims_detected: [
                "In chữ 'HIGH PROTEIN' cỡ lớn mặt trước",
                "Ghi '0g Trans Fat / khẩu phần' nhưng có CBS & Shortening",
                "Ghi theo khẩu phần 45g dễ gây hiểu lầm",
              ],
              nutri_trap_warning:
                "Bẫy khẩu phần, đường ẩn & chất béo công nghiệp: Một gói 90g chứa tới 22g đường và 390 kcal. Nhãn ghi 0g Trans Fat theo khẩu phần nhưng lớp phủ có CBS & Shortening (chứa chất béo bão hòa cao / nguy cơ trans fat vi lượng).",
              hidden_bad_fat_signals: [
                {
                  ingredient: "Chất béo thay thế bơ ca cao (CBS)",
                  risk_level: "moderate",
                  reason_vi:
                    "Thường dùng ở lớp phủ socola giá rẻ, giàu chất béo bão hòa & có thể lẫn trans fat nếu hydro hóa chưa hoàn toàn.",
                },
                {
                  ingredient: "Shortening thực vật",
                  risk_level: "moderate",
                  reason_vi:
                    "Ghi chung chung không rõ mức độ hydro hóa — không nên nạp thường xuyên khi ăn Eat Clean/Gym.",
                },
              ],
              short_verdict:
                "Thích hợp ăn nhanh trước khi chạy bộ đường dài hơn là dùng giảm cân/xiết cơ.",
              healthy_swap_tip:
                "Với 65.000đ, bạn mua được gần 0.9kg ức gà (~200g đạm) hoặc 20 quả trứng (~138g đạm).",
            },
          },
        },
      },
    ],
  },
  {
    id: "winmart-promo-battle",
    titleVi: "Tem Giá Khuyến Mãi Mua 2 Tặng 1",
    subtitleVi: "Sữa Đậu Nành Không Đường (KM 2+1) vs Sữa Tươi Tiệt Trùng",
    badgeVi: "Tính KM tự động",
    mode: "compare",
    storyVi:
      "Thử thách toán học siêu thị: Sữa đậu nành đang có tem vàng 'Mua 2 lốc tặng 1 lốc' (24.000đ/lốc). MacroMate tự quy đổi giá hiệu dụng còn 16.000đ/lốc để so kèo công bằng với sữa tươi 34.000đ!",
    items: [
      {
        preview: {
          shelfTagTitle: "SỮA ĐẬU NÀNH KHÔNG ĐƯỜNG 4×180ML",
          shelfTagPrice: "24.000đ / lốc",
          shelfTagPromo: "MUA 2 TẶNG 1 (Tem vàng)",
          nutritionLines: [
            "Trên 100ml: 39 kcal",
            "Chất đạm: 3.1 g",
            "Đường: 0.6 g | Chất béo: 1.8 g",
          ],
        },
        product: {
          id: "demo-soymilk-promo",
          source: "judge_demo",
          createdAt: DEMO_TIME,
          priceOverride: null,
          packOverride: null,
          extraction: {
            product_name: "Sữa Đậu Nành Không Đường (Lốc 4×180ml)",
            brand: "Fami / Vinasoy Style",
            category_id: "eggs_tofu_plant",
            confidence: "high",
            price_extracted: {
              found_in_image: true,
              raw_price_vnd: 24000,
              promo_type: "buy_x_get_y",
              buy_x: 2,
              get_y: 1,
              price_note: "Tem vàng WinMart: Mua 2 tặng 1",
            },
            packaging: {
              unit_net_amount: 180,
              unit_type: "ml",
              pack_count: 4,
              needs_pack_confirmation: false,
              common_pack_options: [
                {
                  label: "1 hộp lẻ 180ml",
                  unit_net_amount: 180,
                  unit_type: "ml",
                  pack_count: 1,
                },
                {
                  label: "Lốc 4×180ml (720ml)",
                  unit_net_amount: 180,
                  unit_type: "ml",
                  pack_count: 4,
                },
                {
                  label: "Hộp lớn 1000ml",
                  unit_net_amount: 1000,
                  unit_type: "ml",
                  pack_count: 1,
                },
              ],
            },
            nutrition_raw: {
              basis: "per_100ml",
              serving_size_amount: 180,
              servings_per_pack: 1,
              calories: 39,
              protein_g: 3.1,
              carbs_g: 2.2,
              sugar_g: 0.6,
              fat_g: 1.8,
              saturated_fat_g: 0.3,
              sodium_mg: 40,
            },
            ai_insights: {
              marketing_claims_detected: ["Không đường", "100% Đạm thực vật"],
              nutri_trap_warning: null,
              short_verdict:
                "Deal cực hời nhờ khuyến mãi Mua 2 tặng 1: giá hiệu dụng chỉ 16.000đ/lốc cho 22.3g đạm sạch.",
              healthy_swap_tip: null,
            },
          },
        },
      },
      {
        preview: {
          shelfTagTitle: "SỮA TƯƠI TIỆT TRÙNG ÍT ĐƯỜNG 4×180ML",
          shelfTagPrice: "34.000đ / lốc",
          shelfTagPromo: "Giá thường",
          nutritionLines: [
            "Trên 100ml: 62 kcal",
            "Chất đạm: 3.0 g",
            "Đường: 7.2 g | Chất béo: 3.2 g",
          ],
        },
        product: {
          id: "demo-freshmilk-regular",
          source: "judge_demo",
          createdAt: DEMO_TIME,
          priceOverride: null,
          packOverride: null,
          extraction: {
            product_name: "Sữa Tươi Tiệt Trùng Ít Đường (Lốc 4×180ml)",
            brand: "Dairy Standard",
            category_id: "milk_yogurt",
            confidence: "high",
            price_extracted: {
              found_in_image: true,
              raw_price_vnd: 34000,
              promo_type: "single_price",
              buy_x: null,
              get_y: null,
              price_note: "Giá niêm yết thường",
            },
            packaging: {
              unit_net_amount: 180,
              unit_type: "ml",
              pack_count: 4,
              needs_pack_confirmation: false,
              common_pack_options: [
                {
                  label: "1 hộp 180ml",
                  unit_net_amount: 180,
                  unit_type: "ml",
                  pack_count: 1,
                },
                {
                  label: "Lốc 4×180ml (720ml)",
                  unit_net_amount: 180,
                  unit_type: "ml",
                  pack_count: 4,
                },
                {
                  label: "Hộp 1 lít (1000ml)",
                  unit_net_amount: 1000,
                  unit_type: "ml",
                  pack_count: 1,
                },
              ],
            },
            nutrition_raw: {
              basis: "per_100ml",
              serving_size_amount: 180,
              servings_per_pack: 1,
              calories: 62,
              protein_g: 3.0,
              carbs_g: 7.5,
              sugar_g: 7.2,
              fat_g: 3.2,
              saturated_fat_g: 2.0,
              sodium_mg: 45,
            },
            ai_insights: {
              marketing_claims_detected: ["Ít đường", "Tươi sạch"],
              nutri_trap_warning:
                "Lưu ý nhãn 'Ít đường' vẫn chứa ~51.8g đường cho cả lốc 4 hộp (gấp 12 lần sữa đậu nành không đường).",
              short_verdict:
                "Cân bằng dinh dưỡng nhưng chi phí đạm đắt hơn gấp đôi so với sữa đậu nành đang khuyến mãi.",
              healthy_swap_tip:
                "Nếu thích sữa bò, hãy chọn loại Không Đường dạng hộp 1 lít để giảm 25% chi phí.",
            },
          },
        },
      },
    ],
  },
  {
    id: "market-vs-supermarket",
    titleVi: "Chợ Truyền Thống vs Siêu Thị",
    subtitleVi: "Ức gà tươi chợ (75k/kg) vs Xúc xích ức gà đóng gói (29k/120g)",
    badgeVi: "Tiết kiệm > 500k/tháng",
    mode: "compare",
    storyVi:
      "Minh họa khả năng xử lý thực phẩm tươi sống không nhãn (dữ liệu Viện Dinh dưỡng) đối đầu trực tiếp với thực phẩm chế biến sẵn gắn mác 'ức gà eat clean'.",
    items: [
      {
        preview: {
          shelfTagTitle: "ỨC GÀ PHI LÊ TƯƠI (CHỢ / QUẦY THỊT)",
          shelfTagPrice: "75.000đ / kg",
          shelfTagPromo: "Dữ liệu Viện Dinh dưỡng VN",
          nutritionLines: [
            "Trên 100g: 120 kcal",
            "Chất đạm: 23.0 g | Đường: 0 g",
            "Chất béo: 2.6 g",
          ],
        },
        product: {
          id: "demo-fresh-chicken-breast",
          source: "fresh_market",
          freshFoodId: "fresh-uc-ga",
          unitLabelVi: "1 kg",
          createdAt: DEMO_TIME,
          priceOverride: null,
          packOverride: null,
          extraction: {
            product_name: "Ức gà phi lê bỏ da (1 kg)",
            brand: "Thực phẩm tươi sống chợ VN",
            category_id: "meat_poultry_fish",
            confidence: "high",
            price_extracted: {
              found_in_image: false,
              raw_price_vnd: 75000,
              promo_type: "single_price",
              buy_x: null,
              get_y: null,
              price_note: "Giá chợ/quầy thịt tươi ~75k/kg",
            },
            packaging: {
              unit_net_amount: 1000,
              unit_type: "g",
              pack_count: 1,
              needs_pack_confirmation: false,
              common_pack_options: [
                { label: "500g", unit_net_amount: 500, unit_type: "g", pack_count: 1 },
                { label: "1 kg", unit_net_amount: 1000, unit_type: "g", pack_count: 1 },
              ],
            },
            nutrition_raw: {
              basis: "per_100g",
              serving_size_amount: 100,
              servings_per_pack: 10,
              calories: 120,
              protein_g: 23.0,
              carbs_g: 0,
              sugar_g: 0,
              fat_g: 2.6,
              saturated_fat_g: 0.7,
              sodium_mg: 65,
            },
            ai_insights: {
              marketing_claims_detected: ["Thực phẩm thô chuẩn Viện Dinh dưỡng"],
              nutri_trap_warning: null,
              short_verdict:
                "Vua kinh tế & đạm nạc: chỉ ~3.260đ cho 10g Protein, mật độ đạm đạt 77%.",
              healthy_swap_tip: null,
            },
          },
        },
      },
      {
        preview: {
          shelfTagTitle: "XÚC XÍCH ỨC GÀ EAT CLEAN (GÓI 120G)",
          shelfTagPrice: "29.000đ / gói",
          shelfTagPromo: "Gói 3 cây × 40g",
          nutritionLines: [
            "Trên 100g: 145 kcal",
            "Chất đạm: 14.0 g | Tinh bột: 8.5 g",
            "Natri (Muối): 680 mg",
          ],
        },
        product: {
          id: "demo-chicken-sausage",
          source: "judge_demo",
          createdAt: DEMO_TIME,
          priceOverride: null,
          packOverride: null,
          extraction: {
            product_name: "Xúc xích ức gà ăn liền (Gói 120g)",
            brand: "LeanSnack Deli",
            category_id: "processed_meat",
            confidence: "high",
            price_extracted: {
              found_in_image: true,
              raw_price_vnd: 29000,
              promo_type: "single_price",
              buy_x: null,
              get_y: null,
              price_note: "Giá quầy đồ nguội siêu thị",
            },
            packaging: {
              unit_net_amount: 40,
              unit_type: "g",
              pack_count: 3,
              needs_pack_confirmation: false,
              common_pack_options: [
                { label: "1 cây lẻ 40g", unit_net_amount: 40, unit_type: "g", pack_count: 1 },
                { label: "Gói 3 cây (120g)", unit_net_amount: 40, unit_type: "g", pack_count: 3 },
                { label: "Gói lớn 200g", unit_net_amount: 200, unit_type: "g", pack_count: 1 },
              ],
            },
            nutrition_raw: {
              basis: "per_100g",
              serving_size_amount: 40,
              servings_per_pack: 3,
              calories: 145,
              protein_g: 14.0,
              carbs_g: 8.5,
              sugar_g: 2.5,
              fat_g: 6.0,
              saturated_fat_g: 1.8,
              sodium_mg: 680,
            },
            ai_insights: {
              marketing_claims_detected: ["Làm từ ức gà", "Tiện lợi ăn liền"],
              nutri_trap_warning:
                "Đã pha thêm tinh bột & muối cao (680mg natri/100g). Chi phí mỗi 10g Protein đắt gấp 5.3 lần ức gà tươi!",
              short_verdict:
                "Chỉ nên mua dự phòng khi bận rộn không nấu được, không nên dùng làm nguồn đạm chính hằng ngày.",
              healthy_swap_tip:
                "Luộc sẵn ức gà tươi hoặc mua trứng gà công nghiệp để tiết kiệm hơn 1.2 triệu/tháng.",
            },
          },
        },
      },
    ],
  },
];
