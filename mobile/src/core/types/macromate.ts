// AUTO-GENERATED from src/ via scripts/sync-mobile-core.mjs — DO NOT EDIT DIRECTLY.

import { z } from "zod";

export type PersonaMode = "gym" | "student" | "eat_clean";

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

export type PGrade = "S" | "A" | "B" | "C" | "D";

export type UnitType = "g" | "ml";

export interface PackOption {
  label: string;
  unit_net_amount: number;
  unit_type: UnitType;
  pack_count: number;
}

export interface BadFatSignal {
  ingredient: string;
  risk_level: "high" | "moderate";
  reason_vi: string;
}

export interface ScanExtractionResult {
  product_name: string;
  brand: string | null;
  category_id: CategoryId;
  confidence: "high" | "medium" | "low";
  price_extracted: {
    found_in_image: boolean;
    raw_price_vnd: number | null;
    promo_type: PromoType;
    buy_x: number | null;
    get_y: number | null;
    price_note: string | null;
  };
  packaging: {
    unit_net_amount: number | null;
    unit_type: UnitType;
    pack_count: number;
    needs_pack_confirmation: boolean;
    common_pack_options: PackOption[];
  };
  nutrition_raw: {
    basis: NutritionBasis;
    serving_size_amount: number | null;
    servings_per_pack: number | null;
    calories: number;
    protein_g: number;
    carbs_g: number;
    sugar_g: number | null;
    fat_g: number;
    saturated_fat_g: number | null;
    sodium_mg: number | null;
  };
  ai_insights: {
    marketing_claims_detected: string[];
    nutri_trap_warning: string | null;
    hidden_bad_fat_signals?: BadFatSignal[];
    short_verdict: string;
    healthy_swap_tip: string | null;
  };
}

export const BadFatSignalZodSchema = z.object({
  ingredient: z.string().min(1),
  risk_level: z.enum(["high", "moderate"]).default("moderate"),
  reason_vi: z.string().min(1),
});

export const PackOptionZodSchema = z.object({
  label: z.string().min(1),
  unit_net_amount: z.number().positive(),
  unit_type: z.enum(["g", "ml"]),
  pack_count: z.number().int().min(1).default(1),
});

export const ScanExtractionZodSchema = z.object({
  product_name: z.string().min(1),
  brand: z.string().nullable().default(null),
  category_id: z
    .enum([
      "milk_yogurt",
      "meat_poultry_fish",
      "eggs_tofu_plant",
      "processed_meat",
      "protein_snacks_bars",
      "supplements_whey",
      "seafood_canned",
      "nuts_seeds",
      "beverages_sweet",
      "other_packaged",
    ])
    .default("other_packaged"),
  confidence: z.enum(["high", "medium", "low"]).default("medium"),
  price_extracted: z.object({
    found_in_image: z.boolean().default(false),
    raw_price_vnd: z.number().nonnegative().nullable().default(null),
    promo_type: z
      .enum(["single_price", "promo_price", "buy_x_get_y"])
      .default("single_price"),
    buy_x: z.number().int().positive().nullable().default(null),
    get_y: z.number().int().positive().nullable().default(null),
    price_note: z.string().nullable().default(null),
  }),
  packaging: z.object({
    unit_net_amount: z.number().positive().nullable().default(null),
    unit_type: z.enum(["g", "ml"]).default("g"),
    pack_count: z.number().int().min(1).default(1),
    needs_pack_confirmation: z.boolean().default(false),
    common_pack_options: z.array(PackOptionZodSchema).default([]),
  }),
  nutrition_raw: z.object({
    basis: z
      .enum(["per_100g", "per_100ml", "per_serving", "per_package"])
      .default("per_100g"),
    serving_size_amount: z.number().positive().nullable().default(null),
    servings_per_pack: z.number().positive().nullable().default(null),
    calories: z.number().nonnegative().default(0),
    protein_g: z.number().nonnegative().default(0),
    carbs_g: z.number().nonnegative().default(0),
    sugar_g: z.number().nonnegative().nullable().default(null),
    fat_g: z.number().nonnegative().default(0),
    saturated_fat_g: z.number().nonnegative().nullable().default(null),
    sodium_mg: z.number().nonnegative().nullable().default(null),
  }),
  ai_insights: z.object({
    marketing_claims_detected: z.array(z.string()).default([]),
    nutri_trap_warning: z.string().nullable().default(null),
    hidden_bad_fat_signals: z.array(BadFatSignalZodSchema).default([]),
    short_verdict: z.string().min(1),
    healthy_swap_tip: z.string().nullable().default(null),
  }),
});

export interface PriceOverride {
  rawPriceVnd: number;
  promoType: PromoType;
  buyX?: number | null;
  getY?: number | null;
  priceNote?: string | null;
}

export interface PackOverride {
  unitNetAmount: number;
  unitType: UnitType;
  packCount: number;
  label?: string;
}

export interface ComputedMetrics {
  unitNetAmount: number;
  unitType: UnitType;
  packCount: number;
  totalNetAmount: number;
  scale: number;
  usedFallbackScale: boolean;
  needsPackConfirmation: boolean;

  rawPriceVnd: number;
  promoType: PromoType;
  buyX: number | null;
  getY: number | null;
  effectivePriceVnd: number;
  hasPrice: boolean;

  totalCalories: number;
  totalProteinG: number;
  totalCarbsG: number;
  hasSugarData: boolean;
  totalSugarG: number;
  totalFatG: number;
  totalSaturatedFatG: number;
  sugarPer100Equivalent: number;

  costPer10gProtein: number | null;
  costPer500Kcal: number | null;
  proteinDensityPct: number;
  sugarRatioPct: number;

  numericScore: number; // 1 (D) to 5 (S)
  grade: PGrade;
  gradeReasons: string[];
  benchmarkDiffPct: number | null; // negative means cheaper than category median
  estimatedSavingsVnd: number;
  hasHighRiskTransFat: boolean;
  hiddenBadFatCount: number;
}

export type ProductSource = "ai_scan" | "judge_demo" | "fresh_market";

export interface AnalyzedProduct {
  id: string;
  source: ProductSource;
  modelUsed?: string;
  createdAt: string;
  extraction: ScanExtractionResult;
  priceOverride: PriceOverride | null;
  packOverride: PackOverride | null;
  freshFoodId?: string;
  unitLabelVi?: string;
}

export type FreshFoodGroup =
  | "thit_gia_cam"
  | "trung_dau"
  | "hai_san"
  | "tinh_bot_sach";

export interface FreshFoodItem {
  id: string;
  nameVi: string;
  group: FreshFoodGroup;
  categoryId: CategoryId;
  unitLabel: string;
  edibleGramsPerUnit: number;
  unitType: UnitType;
  defaultPriceVnd: number;
  presetPricesVnd: number[];
  per100g: {
    calories: number;
    protein_g: number;
    carbs_g: number;
    sugar_g: number;
    fat_g: number;
    saturated_fat_g: number;
  };
  tipVi: string;
}

export interface PocketItem {
  id: string;
  product: AnalyzedProduct;
  quantity: number;
  addedAt: string;
}

export interface DemoLabelPreview {
  shelfTagTitle: string;
  shelfTagPrice: string;
  shelfTagPromo?: string;
  nutritionLines: string[];
}

export interface JudgeDemoScenario {
  id: string;
  titleVi: string;
  subtitleVi: string;
  badgeVi: string;
  mode: "single" | "compare";
  storyVi: string;
  items: Array<{
    product: AnalyzedProduct;
    preview: DemoLabelPreview;
  }>;
}

export interface CompareScoredItem {
  product: AnalyzedProduct;
  metrics: ComputedMetrics;
  badges: Array<"economic_king" | "clean_protein_king" | "overall_winner">;
}

export interface CompareResult {
  items: CompareScoredItem[];
  economicKingId: string | null;
  cleanProteinKingId: string | null;
  overallWinnerId: string | null;
  monthlySavingsVnd: number;
  headlineVi: string;
  detailVi: string;
}
