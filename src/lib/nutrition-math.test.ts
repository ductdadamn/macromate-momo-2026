import { describe, expect, it } from "vitest";
import { FRESH_FOODS_VN } from "@/data/fresh-foods-vn";
import { JUDGE_DEMO_SCENARIOS } from "@/data/judge-demo-items";
import {
  calculateEffectivePrice,
  calculateScale,
  computeProductMetrics,
  createAnalyzedProductFromFreshFood,
} from "@/lib/nutrition-math";
import type { ScanExtractionResult } from "@/types/macromate";

const BASE_MILK_EXTRACTION: ScanExtractionResult = {
  product_name: "Sữa Tươi Test",
  brand: "TestBrand",
  category_id: "milk_yogurt",
  confidence: "high",
  price_extracted: {
    found_in_image: true,
    raw_price_vnd: 36000,
    promo_type: "single_price",
    buy_x: null,
    get_y: null,
    price_note: null,
  },
  packaging: {
    unit_net_amount: 180,
    unit_type: "ml",
    pack_count: 4,
    needs_pack_confirmation: false,
    common_pack_options: [],
  },
  nutrition_raw: {
    basis: "per_100ml",
    serving_size_amount: 180,
    servings_per_pack: 1,
    calories: 60,
    protein_g: 3.0,
    carbs_g: 5.0,
    sugar_g: 4.5,
    fat_g: 3.0,
    saturated_fat_g: 1.8,
    sodium_mg: 45,
  },
  ai_insights: {
    marketing_claims_detected: [],
    nutri_trap_warning: null,
    short_verdict: "Sữa tươi tiêu chuẩn",
    healthy_swap_tip: null,
  },
};

describe("calculateEffectivePrice", () => {
  it("returns raw price for single_price and promo_price", () => {
    expect(calculateEffectivePrice(24000, "single_price")).toBe(24000);
    expect(calculateEffectivePrice(19500, "promo_price")).toBe(19500);
  });

  it("calculates buy 2 get 1 free correctly", () => {
    // 24.000 x 2 / (2 + 1) = 16.000
    expect(calculateEffectivePrice(24000, "buy_x_get_y", 2, 1)).toBe(16000);
  });

  it("calculates buy 1 get 1 free correctly", () => {
    expect(calculateEffectivePrice(50000, "buy_x_get_y", 1, 1)).toBe(25000);
  });
});

describe("calculateScale", () => {
  it("scales per_100ml across multi-pack lốc 4x180ml", () => {
    const res = calculateScale("per_100ml", 180, 4);
    expect(res.scale).toBeCloseTo(7.2, 4);
    expect(res.usedFallback).toBe(false);
  });

  it("scales per_serving using total net amount when user picks pack chip", () => {
    // 90g package with 45g serving -> scale = 2
    const res = calculateScale("per_serving", 90, 1, 45, 2);
    expect(res.scale).toBeCloseTo(2, 4);

    // User switches chip to 1 single 45g bar -> scale = 1
    const singleRes = calculateScale("per_serving", 45, 1, 45, 2);
    expect(singleRes.scale).toBeCloseTo(1, 4);
  });

  it("scales per_package by packCount", () => {
    const res = calculateScale("per_package", 100, 3);
    expect(res.scale).toBe(3);
  });

  it("uses fallback when per_serving has no serving size and no servings_per_pack", () => {
    const res = calculateScale("per_serving", 100, 2, null, null);
    expect(res.scale).toBe(2);
    expect(res.usedFallback).toBe(true);
  });
});

describe("computeProductMetrics", () => {
  it("computes Hero Metrics for lốc 4x180ml milk accurately", () => {
    const metrics = computeProductMetrics(BASE_MILK_EXTRACTION, {
      personaMode: "gym",
    });
    // 720ml -> 7.2 * 3g protein = 21.6g protein
    expect(metrics.totalNetAmount).toBe(720);
    expect(metrics.totalProteinG).toBe(21.6);
    // 36000 / 21.6 * 10 = 16667 VND / 10g protein
    expect(metrics.costPer10gProtein).toBe(16667);
    // (3.0 * 4 / 60) * 100 = 20%
    expect(metrics.proteinDensityPct).toBe(20);
  });

  it("handles zero/negligible protein safely without Infinity or NaN", () => {
    const sugarWater: ScanExtractionResult = {
      ...BASE_MILK_EXTRACTION,
      category_id: "beverages_sweet",
      nutrition_raw: {
        ...BASE_MILK_EXTRACTION.nutrition_raw,
        calories: 42,
        protein_g: 0,
        carbs_g: 10.5,
        sugar_g: 10.5,
        fat_g: 0,
      },
    };
    const metrics = computeProductMetrics(sugarWater, { personaMode: "gym" });
    expect(metrics.costPer10gProtein).toBeNull();
    expect(metrics.proteinDensityPct).toBe(0);
    expect(metrics.grade).toBe("D");
  });

  it("clamps proteinDensityPct at 100% if label calories are slightly under-reported", () => {
    const weirdLabel: ScanExtractionResult = {
      ...BASE_MILK_EXTRACTION,
      nutrition_raw: {
        ...BASE_MILK_EXTRACTION.nutrition_raw,
        calories: 80,
        protein_g: 25, // 25 * 4 = 100 > 80
      },
    };
    const metrics = computeProductMetrics(weirdLabel);
    expect(metrics.proteinDensityPct).toBe(100);
  });

  it("penalizes high-sugar yogurt drink in eat_clean mode", () => {
    const yogurtBattle = JUDGE_DEMO_SCENARIOS[0];
    const sugaryDrink = yogurtBattle.items[1].product.extraction;

    const eatCleanMetrics = computeProductMetrics(sugaryDrink, {
      personaMode: "eat_clean",
    });
    expect(eatCleanMetrics.sugarRatioPct).toBe(75);
    expect(eatCleanMetrics.grade).toBe("D");
  });

  it("recomputes 0ms when packOverride and priceOverride are applied", () => {
    const barDemo = JUDGE_DEMO_SCENARIOS[1].items[0].product.extraction;
    const defaultMetrics = computeProductMetrics(barDemo);
    expect(defaultMetrics.totalProteinG).toBe(22); // 2 servings x 11g

    const singleBar = computeProductMetrics(barDemo, {
      packOverride: { unitNetAmount: 45, unitType: "g", packCount: 1 },
      priceOverride: { rawPriceVnd: 35000, promoType: "single_price" },
    });
    expect(singleBar.totalProteinG).toBe(11);
    expect(singleBar.effectivePriceVnd).toBe(35000);
    expect(singleBar.costPer10gProtein).toBe(Math.round((35000 / 11) * 10));
  });

  it("computes fresh market chicken breast as Grade S/A economic powerhouse", () => {
    const chicken = FRESH_FOODS_VN.find((f) => f.id === "fresh-uc-ga")!;
    const product = createAnalyzedProductFromFreshFood(chicken, 75000);
    const metrics = computeProductMetrics(product.extraction, {
      personaMode: "gym",
    });

    expect(metrics.totalProteinG).toBe(230);
    expect(metrics.proteinDensityPct).toBe(77);
    expect(metrics.costPer10gProtein).toBe(3261);
    expect(metrics.grade).toBe("S");
  });

  it("tracks hasSugarData accurately when sugar_g is null vs 0", () => {
    const unlistedSugar: ScanExtractionResult = {
      ...BASE_MILK_EXTRACTION,
      nutrition_raw: {
        ...BASE_MILK_EXTRACTION.nutrition_raw,
        calories: 50,
        protein_g: 5.5, // 44% protein density
        sugar_g: null,
      },
    };
    const mNull = computeProductMetrics(unlistedSugar, {
      personaMode: "eat_clean",
    });
    expect(mNull.hasSugarData).toBe(false);
    expect(mNull.gradeReasons.some((r) => r.includes("Ít đường"))).toBe(false);

    const explicitZeroSugar: ScanExtractionResult = {
      ...unlistedSugar,
      nutrition_raw: {
        ...unlistedSugar.nutrition_raw,
        sugar_g: 0,
      },
    };
    const mZero = computeProductMetrics(explicitZeroSugar, {
      personaMode: "eat_clean",
    });
    expect(mZero.hasSugarData).toBe(true);
    expect(mZero.gradeReasons.some((r) => r.includes("Ít đường"))).toBe(true);
  });

  it("penalizes high-risk PHO trans fat in eat_clean and gym modes", () => {
    const phoSnack: ScanExtractionResult = {
      ...BASE_MILK_EXTRACTION,
      nutrition_raw: {
        ...BASE_MILK_EXTRACTION.nutrition_raw,
        calories: 50,
        protein_g: 5.5, // 44% protein density
        sugar_g: 0,
      },
      ai_insights: {
        ...BASE_MILK_EXTRACTION.ai_insights,
        hidden_bad_fat_signals: [
          {
            ingredient: "Partially hydrogenated oil (PHO)",
            risk_level: "high",
            reason_vi: "Chứa trans fat nhân tạo.",
          },
        ],
      },
    };

    const eatClean = computeProductMetrics(phoSnack, {
      personaMode: "eat_clean",
    });
    expect(eatClean.hasHighRiskTransFat).toBe(true);
    expect(eatClean.hiddenBadFatCount).toBe(1);
    expect(eatClean.gradeReasons.some((r) => r.includes("Ít đường"))).toBe(
      false
    );
    expect(eatClean.gradeReasons.some((r) => r.includes("Trans Fat"))).toBe(
      true
    );

    const gym = computeProductMetrics(phoSnack, { personaMode: "gym" });
    expect(gym.gradeReasons.some((r) => r.includes("Trans Fat"))).toBe(true);
  });

  it("tracks moderate hidden bad fat ingredients and adjusts eat_clean grade", () => {
    const cleanBase: ScanExtractionResult = {
      ...BASE_MILK_EXTRACTION,
      price_extracted: {
        ...BASE_MILK_EXTRACTION.price_extracted,
        raw_price_vnd: 12000, // very cheap -> baseScore 4
      },
      nutrition_raw: {
        ...BASE_MILK_EXTRACTION.nutrition_raw,
        calories: 60,
        protein_g: 6.0,
        sugar_g: 1.0,
      },
    };

    const withModerate = {
      ...cleanBase,
      ai_insights: {
        ...cleanBase.ai_insights,
        hidden_bad_fat_signals: [
          {
            ingredient: "Shortening",
            risk_level: "moderate" as const,
            reason_vi: "Không rõ mức độ hydro hóa.",
          },
          {
            ingredient: "CBS",
            risk_level: "moderate" as const,
            reason_vi: "Chất béo thay thế bơ ca cao.",
          },
        ],
      },
    };

    const cleanMetrics = computeProductMetrics(cleanBase, {
      personaMode: "eat_clean",
    });
    const moderateMetrics = computeProductMetrics(withModerate, {
      personaMode: "eat_clean",
    });

    expect(moderateMetrics.hasHighRiskTransFat).toBe(false);
    expect(moderateMetrics.hiddenBadFatCount).toBe(2);
    expect(moderateMetrics.numericScore).toBeLessThan(cleanMetrics.numericScore);
  });
});
