// AUTO-GENERATED from src/ via scripts/sync-mobile-core.mjs — DO NOT EDIT DIRECTLY.

import type { CategoryId } from "../types/macromate";

export interface CategoryBenchmark {
  id: CategoryId;
  nameVi: string;
  shortNameVi: string;
  /** Nguong chi phi / 10g Protein (VND) theo phan vi thuc te tai sieu thi & cho VN */
  p20: number;
  p40: number;
  p60: number;
  p80: number;
  medianCostPer10g: number;
}

export const CATEGORY_BENCHMARKS: Record<CategoryId, CategoryBenchmark> = {
  eggs_tofu_plant: {
    id: "eggs_tofu_plant",
    nameVi: "Trứng, Đậu phụ & Đạm thực vật",
    shortNameVi: "Trứng & Đậu",
    p20: 3500,
    p40: 5000,
    p60: 7000,
    p80: 9500,
    medianCostPer10g: 5500,
  },
  meat_poultry_fish: {
    id: "meat_poultry_fish",
    nameVi: "Thịt, Cá & Hải sản tươi/đóng gói",
    shortNameVi: "Thịt & Cá",
    p20: 4000,
    p40: 6500,
    p60: 9500,
    p80: 14000,
    medianCostPer10g: 8000,
  },
  milk_yogurt: {
    id: "milk_yogurt",
    nameVi: "Sữa & Sữa chua",
    shortNameVi: "Sữa & Sữa chua",
    p20: 8500,
    p40: 12000,
    p60: 17000,
    p80: 25000,
    medianCostPer10g: 14500,
  },
  processed_meat: {
    id: "processed_meat",
    nameVi: "Xúc xích, Giò chả & Thịt nguội",
    shortNameVi: "Đồ nguội",
    p20: 9000,
    p40: 13500,
    p60: 19000,
    p80: 28000,
    medianCostPer10g: 16000,
  },
  protein_snacks_bars: {
    id: "protein_snacks_bars",
    nameVi: "Bánh Protein, Ngũ cốc & Snack",
    shortNameVi: "Snack / Bar",
    p20: 14000,
    p40: 20000,
    p60: 28000,
    p80: 40000,
    medianCostPer10g: 24000,
  },
  supplements_whey: {
    id: "supplements_whey",
    nameVi: "Whey & Sữa đạm thể thao RTD",
    shortNameVi: "Whey / RTD",
    p20: 8500,
    p40: 11500,
    p60: 15000,
    p80: 20000,
    medianCostPer10g: 13000,
  },
  seafood_canned: {
    id: "seafood_canned",
    nameVi: "Cá hộp & Đồ hộp tiện lợi",
    shortNameVi: "Đồ hộp",
    p20: 7000,
    p40: 10500,
    p60: 15000,
    p80: 21000,
    medianCostPer10g: 12500,
  },
  nuts_seeds: {
    id: "nuts_seeds",
    nameVi: "Các loại hạt & Bơ đậu phộng",
    shortNameVi: "Hạt & Bơ",
    p20: 6500,
    p40: 10000,
    p60: 15000,
    p80: 22000,
    medianCostPer10g: 12500,
  },
  beverages_sweet: {
    id: "beverages_sweet",
    nameVi: "Nước giải khát & Sữa uống có đường",
    shortNameVi: "Đồ uống",
    p20: 18000,
    p40: 28000,
    p60: 45000,
    p80: 70000,
    medianCostPer10g: 35000,
  },
  other_packaged: {
    id: "other_packaged",
    nameVi: "Thực phẩm đóng gói khác",
    shortNameVi: "Đóng gói khác",
    p20: 10000,
    p40: 16000,
    p60: 24000,
    p80: 36000,
    medianCostPer10g: 20000,
  },
};

export const CATEGORY_LIST = Object.values(CATEGORY_BENCHMARKS);
