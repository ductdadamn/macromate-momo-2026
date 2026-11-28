// AUTO-GENERATED from src/ via scripts/sync-mobile-core.mjs — DO NOT EDIT DIRECTLY.

import { getEffectiveProductMetrics } from "../lib/nutrition-math";
import type {
  AnalyzedProduct,
  CompareResult,
  CompareScoredItem,
  PersonaMode,
} from "../types/macromate";

const MONTHLY_PROTEIN_TARGET_G = 900; // 30g Protein/ngay x 30 ngay (tuong duong 1 bua dam chinh)

function formatVndSimple(amount: number): string {
  return `${Math.round(amount).toLocaleString("vi-VN")}đ`;
}

/**
 * So keo doi dau 2-3 san pham theo PersonaMode dang chon.
 * Tu dong vinh danh: Vua Kinh Te, Vua Dam Sach, Chot Keo Toi Uu & uoc tinh tiet kiem thang.
 */
export function compareProducts(
  products: AnalyzedProduct[],
  personaMode: PersonaMode
): CompareResult {
  if (products.length === 0) {
    return {
      items: [],
      economicKingId: null,
      cleanProteinKingId: null,
      overallWinnerId: null,
      monthlySavingsVnd: 0,
      headlineVi: "Chưa có sản phẩm để so kèo",
      detailVi: "Hãy quét ít nhất 2 món hoặc chọn một kèo mẫu trên kệ để so sánh.",
    };
  }

  const scored: CompareScoredItem[] = products.map((product) => ({
    product,
    metrics: getEffectiveProductMetrics(product, personaMode),
    badges: [],
  }));

  // 1. Vua Kinh Te: costPer10gProtein thap nhat (co gia & co dam)
  const validPriceItems = scored.filter(
    (item) => item.metrics.costPer10gProtein !== null
  );
  let economicKingId: string | null = null;
  if (validPriceItems.length > 0) {
    const sortedEcon = [...validPriceItems].sort((a, b) => {
      const diff =
        (a.metrics.costPer10gProtein ?? Infinity) -
        (b.metrics.costPer10gProtein ?? Infinity);
      if (diff !== 0) return diff;
      return b.metrics.proteinDensityPct - a.metrics.proteinDensityPct;
    });
    economicKingId = sortedEcon[0].product.id;
  }

  // 2. Vua Dam Sach: proteinDensityPct cao nhat (tie-break duong thap nhat)
  const sortedClean = [...scored].sort((a, b) => {
    const densityDiff = b.metrics.proteinDensityPct - a.metrics.proteinDensityPct;
    if (densityDiff !== 0) return densityDiff;
    return a.metrics.sugarRatioPct - b.metrics.sugarRatioPct;
  });
  const cleanProteinKingId =
    sortedClean[0].metrics.proteinDensityPct > 0
      ? sortedClean[0].product.id
      : null;

  // 3. Chot Keo Toi Uu theo PersonaMode
  const sortedOverall = [...scored].sort((a, b) => {
    if (personaMode === "gym") {
      // Gym uu tien grade score -> costPer10gProtein -> proteinDensity
      const scoreDiff = b.metrics.numericScore - a.metrics.numericScore;
      if (scoreDiff !== 0) return scoreDiff;
      const costA = a.metrics.costPer10gProtein ?? Number.MAX_SAFE_INTEGER;
      const costB = b.metrics.costPer10gProtein ?? Number.MAX_SAFE_INTEGER;
      if (costA !== costB) return costA - costB;
      return b.metrics.proteinDensityPct - a.metrics.proteinDensityPct;
    }

    if (personaMode === "eat_clean") {
      // Eat clean uu tien grade score -> it duong -> proteinDensity -> gia
      const scoreDiff = b.metrics.numericScore - a.metrics.numericScore;
      if (scoreDiff !== 0) return scoreDiff;
      const sugarDiff = a.metrics.sugarRatioPct - b.metrics.sugarRatioPct;
      if (sugarDiff !== 0) return sugarDiff;
      return b.metrics.proteinDensityPct - a.metrics.proteinDensityPct;
    }

    // student: uu tien grade score -> gia/10g -> gia/500kcal
    const scoreDiff = b.metrics.numericScore - a.metrics.numericScore;
    if (scoreDiff !== 0) return scoreDiff;
    const costA = a.metrics.costPer10gProtein ?? Number.MAX_SAFE_INTEGER;
    const costB = b.metrics.costPer10gProtein ?? Number.MAX_SAFE_INTEGER;
    if (costA !== costB) return costA - costB;
    const kcalCostA = a.metrics.costPer500Kcal ?? Number.MAX_SAFE_INTEGER;
    const kcalCostB = b.metrics.costPer500Kcal ?? Number.MAX_SAFE_INTEGER;
    return kcalCostA - kcalCostB;
  });

  const overallWinner = sortedOverall[0];
  const overallWinnerId = overallWinner.product.id;

  // Assign badges
  for (const item of scored) {
    if (item.product.id === economicKingId) {
      item.badges.push("economic_king");
    }
    if (item.product.id === cleanProteinKingId) {
      item.badges.push("clean_protein_king");
    }
    if (item.product.id === overallWinnerId && scored.length >= 2) {
      item.badges.push("overall_winner");
    }
  }

  // 4. Tinh tiet kiem hang thang khi nap 30g Protein/ngay (900g/thang)
  let monthlySavingsVnd = 0;
  let headlineVi = `Chốt kèo: ${overallWinner.product.extraction.product_name}`;
  let detailVi = "Hãy thêm ít nhất 1 món nữa để so sánh hiệu quả chi tiêu.";

  if (scored.length >= 2) {
    const winnerCost10g = overallWinner.metrics.costPer10gProtein;
    const priciestRival = [...validPriceItems]
      .filter((x) => x.product.id !== overallWinnerId)
      .sort(
        (a, b) =>
          (b.metrics.costPer10gProtein ?? 0) - (a.metrics.costPer10gProtein ?? 0)
      )[0];

    if (
      winnerCost10g !== null &&
      priciestRival &&
      priciestRival.metrics.costPer10gProtein !== null &&
      priciestRival.metrics.costPer10gProtein > winnerCost10g
    ) {
      const diffPer10g = priciestRival.metrics.costPer10gProtein - winnerCost10g;
      monthlySavingsVnd = Math.round((diffPer10g * MONTHLY_PROTEIN_TARGET_G) / 10);
      const ratio = (
        priciestRival.metrics.costPer10gProtein / Math.max(1, winnerCost10g)
      ).toFixed(1);

      headlineVi = `Chọn "${overallWinner.product.extraction.product_name}" hời hơn ${ratio}x!`;
      detailVi = `Với mục tiêu nạp 30g Protein/ngày, chọn món thắng giúp bạn tiết kiệm ~${formatVndSimple(monthlySavingsVnd)}/tháng so với "${priciestRival.product.extraction.product_name}".`;
    } else if (personaMode === "eat_clean") {
      headlineVi = `Sạch nhất: ${overallWinner.product.extraction.product_name}`;
      detailVi = `Mật độ đạm ${overallWinner.metrics.proteinDensityPct}% và đường chỉ chiếm ${overallWinner.metrics.sugarRatioPct}% năng lượng.`;
    } else {
      detailVi = `Đạt hạng ${overallWinner.metrics.grade} (${overallWinner.metrics.proteinDensityPct}% mật độ đạm), phù hợp nhất với mục tiêu hiện tại.`;
    }
  }

  return {
    items: scored,
    economicKingId,
    cleanProteinKingId,
    overallWinnerId,
    monthlySavingsVnd,
    headlineVi,
    detailVi,
  };
}
