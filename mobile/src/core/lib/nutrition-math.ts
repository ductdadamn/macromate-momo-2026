// AUTO-GENERATED from src/ via scripts/sync-mobile-core.mjs — DO NOT EDIT DIRECTLY.

import { CATEGORY_BENCHMARKS } from "../data/category-benchmarks";
import type {
  AnalyzedProduct,
  ComputedMetrics,
  FreshFoodItem,
  NutritionBasis,
  PGrade,
  PackOverride,
  PersonaMode,
  PriceOverride,
  PromoType,
  ScanExtractionResult,
} from "../types/macromate";

const GRADE_BY_SCORE: Record<number, PGrade> = {
  1: "D",
  2: "C",
  3: "B",
  4: "A",
  5: "S",
};

function clampScore(score: number): number {
  return Math.max(1, Math.min(5, Math.round(score)));
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Tinh gia hieu dung (VND) cho mot don vi/loc dang xet sau khi ap dung khuyen mai.
 * Voi Mua X tang Y, gia hieu dung moi don vi/loc = round(rawPrice * X / (X + Y)).
 */
export function calculateEffectivePrice(
  rawPriceVnd: number,
  promoType: PromoType,
  buyX?: number | null,
  getY?: number | null
): number {
  const safePrice = Math.max(0, Math.round(rawPriceVnd));
  if (safePrice === 0) return 0;

  if (promoType === "buy_x_get_y") {
    const x = buyX && buyX >= 1 ? buyX : 1;
    const y = getY && getY >= 1 ? getY : 1;
    return Math.round((safePrice * x) / (x + y));
  }

  return safePrice;
}

/**
 * Tinh he so nhan (scale) tu don vi dinh duong tren nhan sang tong luong ca lan mua.
 */
export function calculateScale(
  basis: NutritionBasis,
  unitNetAmount: number,
  packCount: number,
  servingSizeAmount?: number | null,
  servingsPerPack?: number | null
): { scale: number; usedFallback: boolean } {
  const safeUnit = unitNetAmount > 0 ? unitNetAmount : 100;
  const safePack = packCount >= 1 ? packCount : 1;
  const totalNet = safeUnit * safePack;

  if (basis === "per_100g" || basis === "per_100ml") {
    return { scale: totalNet / 100, usedFallback: false };
  }

  if (basis === "per_package") {
    return { scale: safePack, usedFallback: false };
  }

  // basis === "per_serving"
  if (servingsPerPack && servingsPerPack > 0) {
    if (servingSizeAmount && servingSizeAmount > 0) {
      // Neu user bam doi chip quy cach (totalNet khac voi servingsPerPack * servingSizeAmount),
      // uu tien tinh theo totalNet / servingSizeAmount de chip cap nhat chinh xac!
      return { scale: totalNet / servingSizeAmount, usedFallback: false };
    }
    return { scale: servingsPerPack * safePack, usedFallback: false };
  }

  if (servingSizeAmount && servingSizeAmount > 0) {
    return { scale: totalNet / servingSizeAmount, usedFallback: false };
  }

  return { scale: safePack, usedFallback: true };
}

export interface ComputeMetricsOptions {
  priceOverride?: PriceOverride | null;
  packOverride?: PackOverride | null;
  personaMode?: PersonaMode;
}

/**
 * Pipeline tinh toan thuan TypeScript ("AI Extracts, TypeScript Calculates").
 * Dam bao toan bo Hero Metrics & Xep hang P/P deterministic 100% va cap nhat 0ms.
 */
export function computeProductMetrics(
  extraction: ScanExtractionResult,
  options: ComputeMetricsOptions = {}
): ComputedMetrics {
  const personaMode: PersonaMode = options.personaMode ?? "gym";

  // 1. Resolve packaging
  const unitNetAmount =
    options.packOverride?.unitNetAmount ??
    extraction.packaging.unit_net_amount ??
    extraction.nutrition_raw.serving_size_amount ??
    100;
  const unitType = options.packOverride?.unitType ?? extraction.packaging.unit_type;
  const packCount =
    options.packOverride?.packCount ?? Math.max(1, extraction.packaging.pack_count || 1);
  const totalNetAmount = Math.max(1, unitNetAmount * packCount);
  const needsPackConfirmation =
    !options.packOverride && extraction.packaging.needs_pack_confirmation;

  // 2. Resolve price & promo
  const rawPriceVnd =
    options.priceOverride?.rawPriceVnd ?? extraction.price_extracted.raw_price_vnd ?? 0;
  const promoType =
    options.priceOverride?.promoType ?? extraction.price_extracted.promo_type;
  const buyX = options.priceOverride?.buyX ?? extraction.price_extracted.buy_x;
  const getY = options.priceOverride?.getY ?? extraction.price_extracted.get_y;
  const effectivePriceVnd = calculateEffectivePrice(rawPriceVnd, promoType, buyX, getY);
  const hasPrice = effectivePriceVnd > 0;

  // 3. Scale nutrition
  const { scale, usedFallback } = calculateScale(
    extraction.nutrition_raw.basis,
    unitNetAmount,
    packCount,
    extraction.nutrition_raw.serving_size_amount,
    extraction.nutrition_raw.servings_per_pack
  );

  const raw = extraction.nutrition_raw;
  const hasSugarData = raw.sugar_g !== null;
  const rawSugar = raw.sugar_g ?? 0;
  const rawSatFat = raw.saturated_fat_g ?? 0;

  const totalCalories = Math.round(raw.calories * scale);
  const totalProteinG = round1(raw.protein_g * scale);
  const totalCarbsG = round1(raw.carbs_g * scale);
  const totalSugarG = round1(rawSugar * scale);
  const totalFatG = round1(raw.fat_g * scale);
  const totalSaturatedFatG = round1(rawSatFat * scale);

  const sugarPer100Equivalent =
    totalNetAmount > 0 ? round1((totalSugarG / totalNetAmount) * 100) : 0;

  // 4. Hero metrics
  const costPer10gProtein =
    hasPrice && totalProteinG >= 0.5
      ? Math.round((effectivePriceVnd / totalProteinG) * 10)
      : null;

  const costPer500Kcal =
    hasPrice && totalCalories >= 50
      ? Math.round((effectivePriceVnd / totalCalories) * 500)
      : null;

  const proteinDensityPct =
    raw.calories > 0
      ? Math.min(100, Math.round(((raw.protein_g * 4) / raw.calories) * 100))
      : 0;

  const sugarRatioPct =
    raw.calories > 0
      ? Math.min(100, Math.round(((rawSugar * 4) / raw.calories) * 100))
      : 0;

  // 5. Category benchmark & P/P Grade (S / A / B / C / D)
  const benchmark = CATEGORY_BENCHMARKS[extraction.category_id];
  const gradeReasons: string[] = [];

  let baseScore = 2; // Mac dinh C neu chua co gia
  let benchmarkDiffPct: number | null = null;
  let estimatedSavingsVnd = 0;

  if (costPer10gProtein !== null) {
    benchmarkDiffPct = Math.round(
      ((costPer10gProtein - benchmark.medianCostPer10g) / benchmark.medianCostPer10g) * 100
    );

    if (costPer10gProtein <= benchmark.p20) {
      baseScore =
        costPer10gProtein <= benchmark.p20 * 0.75 && proteinDensityPct >= 50 ? 5 : 4;
      gradeReasons.push(`Giá/10g đạm nằm top 20% tốt nhất nhóm ${benchmark.shortNameVi}`);
    } else if (costPer10gProtein <= benchmark.p40) {
      baseScore = 3;
      gradeReasons.push(`Giá/10g đạm tốt hơn mặt bằng chung nhóm ${benchmark.shortNameVi}`);
    } else if (costPer10gProtein <= benchmark.p60) {
      baseScore = 2;
      gradeReasons.push(`Giá/10g đạm ở mức trung bình nhóm ${benchmark.shortNameVi}`);
    } else {
      baseScore = 1;
      gradeReasons.push(`Chi phí/10g đạm cao hơn đa số sản phẩm cùng kệ`);
    }

    if (costPer10gProtein < benchmark.medianCostPer10g) {
      const medianTotalCost = (benchmark.medianCostPer10g / 10) * totalProteinG;
      estimatedSavingsVnd = Math.max(0, Math.round(medianTotalCost - effectivePriceVnd));
    }
  } else if (hasPrice) {
    baseScore = 1;
    gradeReasons.push("Hàm lượng đạm quá thấp (< 0.5g), không hiệu quả để nạp Protein");
  } else {
    gradeReasons.push("Chưa có giá bán — hãy nhập giá để chấm hạng P/P chính xác");
  }

  const badFatSignals = extraction.ai_insights.hidden_bad_fat_signals ?? [];
  const hiddenBadFatCount = badFatSignals.length;
  const hasHighRiskTransFat = badFatSignals.some(
    (s) => s.risk_level === "high"
  );

  // Persona adjustments
  let adjustedScore = baseScore;

  if (personaMode === "gym") {
    if (proteinDensityPct >= 55 && costPer10gProtein !== null) {
      adjustedScore += 1;
      gradeReasons.push(`Mật độ đạm ${proteinDensityPct}% cực nạc (+1 bậc Gym)`);
    } else if (proteinDensityPct < 15) {
      adjustedScore -= 1;
      gradeReasons.push(`Mật độ đạm thấp (${proteinDensityPct}%), chủ yếu là Carb/Fat`);
    }
    if (hasHighRiskTransFat) {
      adjustedScore -= 1;
      gradeReasons.push(
        "Chứa dấu hiệu Trans Fat nhân tạo (ảnh hưởng tim mạch & phục hồi) (-1 bậc Gym)"
      );
    }
  } else if (personaMode === "student") {
    if (
      hasPrice &&
      sugarRatioPct < 30 &&
      ((costPer10gProtein !== null && costPer10gProtein <= 5000) ||
        (costPer500Kcal !== null && costPer500Kcal <= 10000))
    ) {
      adjustedScore += 1;
      gradeReasons.push("Cực kỳ kinh tế cho ngân sách sinh viên (+1 bậc)");
    }
    if (sugarRatioPct >= 45) {
      adjustedScore -= 1;
      gradeReasons.push("Năng lượng rỗng từ đường cao, nhanh đói");
    }
  } else if (personaMode === "eat_clean") {
    if (sugarRatioPct >= 45) {
      adjustedScore -= 2;
      gradeReasons.push(`Cảnh báo Eat Clean: ${sugarRatioPct}% calo đến từ đường (-2 bậc)`);
    } else if (sugarRatioPct >= 25 || sugarPer100Equivalent >= 12) {
      adjustedScore -= 1;
      gradeReasons.push(
        `Lượng đường khá cao (${sugarPer100Equivalent}g/100${unitType}) (-1 bậc Eat Clean)`
      );
    } else if (
      hasSugarData &&
      sugarPer100Equivalent <= 3 &&
      proteinDensityPct >= 40 &&
      hiddenBadFatCount === 0
    ) {
      adjustedScore += 1;
      gradeReasons.push("Ít đường, nguồn đạm sạch chuẩn Eat Clean (+1 bậc)");
    }

    if (hasHighRiskTransFat) {
      adjustedScore -= 2;
      gradeReasons.push(
        "Phát hiện dấu hiệu Trans Fat nhân tạo (PHO / bẫy 0g khẩu phần nhỏ) (-2 bậc Eat Clean)"
      );
    } else if (hiddenBadFatCount > 0) {
      adjustedScore -= 1;
      const previewNames = badFatSignals
        .slice(0, 2)
        .map((s) => s.ingredient)
        .join(", ");
      gradeReasons.push(
        `Có thành phần chất béo xấu ẩn (${previewNames}) (-1 bậc Eat Clean)`
      );
    }
  }

  // Khong co dam thi khong bao gio vuot qua C o che do Gym
  if (personaMode === "gym" && totalProteinG < 0.5) {
    adjustedScore = 1;
  }

  const numericScore = clampScore(adjustedScore);
  const grade = GRADE_BY_SCORE[numericScore] ?? "C";

  return {
    unitNetAmount,
    unitType,
    packCount,
    totalNetAmount,
    scale,
    usedFallbackScale: usedFallback,
    needsPackConfirmation,
    rawPriceVnd,
    promoType,
    buyX: buyX ?? null,
    getY: getY ?? null,
    effectivePriceVnd,
    hasPrice,
    totalCalories,
    totalProteinG,
    totalCarbsG,
    hasSugarData,
    totalSugarG,
    totalFatG,
    totalSaturatedFatG,
    sugarPer100Equivalent,
    costPer10gProtein,
    costPer500Kcal,
    proteinDensityPct,
    sugarRatioPct,
    numericScore,
    grade,
    gradeReasons,
    benchmarkDiffPct,
    estimatedSavingsVnd,
    hasHighRiskTransFat,
    hiddenBadFatCount,
  };
}

export function getEffectiveProductMetrics(
  product: AnalyzedProduct,
  personaMode: PersonaMode
): ComputedMetrics {
  return computeProductMetrics(product.extraction, {
    priceOverride: product.priceOverride,
    packOverride: product.packOverride,
    personaMode,
  });
}

export function createAnalyzedProductFromExtraction(
  extraction: ScanExtractionResult,
  options?: {
    id?: string;
    source?: AnalyzedProduct["source"];
    modelUsed?: string;
    priceOverride?: PriceOverride | null;
    packOverride?: PackOverride | null;
  }
): AnalyzedProduct {
  return {
    id:
      options?.id ??
      `scan-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    source: options?.source ?? "ai_scan",
    modelUsed: options?.modelUsed,
    createdAt: new Date().toISOString(),
    extraction,
    priceOverride: options?.priceOverride ?? null,
    packOverride: options?.packOverride ?? null,
  };
}

export function createAnalyzedProductFromFreshFood(
  food: FreshFoodItem,
  priceVnd: number
): AnalyzedProduct {
  const safePrice = Math.max(0, Math.round(priceVnd));
  const extraction: ScanExtractionResult = {
    product_name: `${food.nameVi} (${food.unitLabel})`,
    brand: "Thực phẩm tươi sống chợ VN",
    category_id: food.categoryId,
    confidence: "high",
    price_extracted: {
      found_in_image: false,
      raw_price_vnd: safePrice,
      promo_type: "single_price",
      buy_x: null,
      get_y: null,
      price_note: `Giá theo ${food.unitLabel}`,
    },
    packaging: {
      unit_net_amount: food.edibleGramsPerUnit,
      unit_type: food.unitType,
      pack_count: 1,
      needs_pack_confirmation: false,
      common_pack_options: [
        {
          label: `Nửa ${food.unitLabel}`,
          unit_net_amount: Math.round(food.edibleGramsPerUnit / 2),
          unit_type: food.unitType,
          pack_count: 1,
        },
        {
          label: food.unitLabel,
          unit_net_amount: food.edibleGramsPerUnit,
          unit_type: food.unitType,
          pack_count: 1,
        },
        {
          label: `2 × ${food.unitLabel}`,
          unit_net_amount: food.edibleGramsPerUnit,
          unit_type: food.unitType,
          pack_count: 2,
        },
      ],
    },
    nutrition_raw: {
      basis: food.unitType === "ml" ? "per_100ml" : "per_100g",
      serving_size_amount: 100,
      servings_per_pack: round1(food.edibleGramsPerUnit / 100),
      calories: food.per100g.calories,
      protein_g: food.per100g.protein_g,
      carbs_g: food.per100g.carbs_g,
      sugar_g: food.per100g.sugar_g,
      fat_g: food.per100g.fat_g,
      saturated_fat_g: food.per100g.saturated_fat_g,
      sodium_mg: null,
    },
    ai_insights: {
      marketing_claims_detected: ["Nguồn dữ liệu chuẩn Viện Dinh dưỡng Quốc gia"],
      nutri_trap_warning: null,
      short_verdict: food.tipVi,
      healthy_swap_tip: null,
    },
  };

  return {
    id: `fresh-${food.id}-${Date.now()}`,
    source: "fresh_market",
    freshFoodId: food.id,
    unitLabelVi: food.unitLabel,
    createdAt: new Date().toISOString(),
    extraction,
    priceOverride: null,
    packOverride: null,
  };
}
