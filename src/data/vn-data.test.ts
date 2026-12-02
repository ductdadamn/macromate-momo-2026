import { describe, expect, it } from "vitest";
import { CATEGORY_BENCHMARKS, CATEGORY_LIST } from "@/data/category-benchmarks";
import { FRESH_FOODS_VN, FRESH_FOOD_GROUP_LABELS } from "@/data/fresh-foods-vn";
import {
  computeProductMetrics,
  createAnalyzedProductFromFreshFood,
} from "@/lib/nutrition-math";
import type { PersonaMode } from "@/types/macromate";

const PERSONA_MODES: PersonaMode[] = ["gym", "student", "eat_clean"];

describe("CATEGORY_BENCHMARKS data integrity", () => {
  it("contains all 10 standard VN categories with strictly increasing percentile thresholds", () => {
    expect(CATEGORY_LIST).toHaveLength(10);

    for (const benchmark of CATEGORY_LIST) {
      expect(benchmark.p20).toBeGreaterThan(0);
      expect(benchmark.p20).toBeLessThan(benchmark.p40);
      expect(benchmark.p40).toBeLessThan(benchmark.p60);
      expect(benchmark.p60).toBeLessThan(benchmark.p80);
      expect(benchmark.medianCostPer10g).toBeGreaterThanOrEqual(benchmark.p40);
      expect(benchmark.medianCostPer10g).toBeLessThanOrEqual(benchmark.p60);
    }
  });
});

describe("FRESH_FOODS_VN data integrity", () => {
  it("has 30 unique items with valid groups, categories, prices, and macros", () => {
    expect(FRESH_FOODS_VN.length).toBeGreaterThanOrEqual(25);
    expect(FRESH_FOODS_VN.length).toBeLessThanOrEqual(35);

    const seenIds = new Set<string>();

    for (const food of FRESH_FOODS_VN) {
      expect(seenIds.has(food.id)).toBe(false);
      seenIds.add(food.id);

      expect(FRESH_FOOD_GROUP_LABELS[food.group]).toBeTruthy();
      expect(CATEGORY_BENCHMARKS[food.categoryId]).toBeDefined();
      expect(food.edibleGramsPerUnit).toBeGreaterThan(0);
      expect(food.defaultPriceVnd).toBeGreaterThan(0);
      expect(food.presetPricesVnd).toContain(food.defaultPriceVnd);

      // presetPricesVnd must be strictly ascending
      for (let i = 1; i < food.presetPricesVnd.length; i++) {
        expect(food.presetPricesVnd[i]).toBeGreaterThan(
          food.presetPricesVnd[i - 1]
        );
      }

      const { calories, protein_g, carbs_g, sugar_g, fat_g, saturated_fat_g } =
        food.per100g;
      expect(calories).toBeGreaterThan(0);
      expect(protein_g).toBeGreaterThanOrEqual(0);
      expect(carbs_g).toBeGreaterThanOrEqual(0);
      expect(sugar_g).toBeGreaterThanOrEqual(0);
      expect(sugar_g).toBeLessThanOrEqual(carbs_g);
      expect(fat_g).toBeGreaterThanOrEqual(0);
      expect(saturated_fat_g).toBeGreaterThanOrEqual(0);
      expect(saturated_fat_g).toBeLessThanOrEqual(fat_g);
    }
  });

  it("produces finite, valid metrics for every fresh food across all 3 persona modes", () => {
    for (const food of FRESH_FOODS_VN) {
      const product = createAnalyzedProductFromFreshFood(
        food,
        food.defaultPriceVnd
      );
      for (const personaMode of PERSONA_MODES) {
        const metrics = computeProductMetrics(product.extraction, {
          personaMode,
        });
        expect(Number.isFinite(metrics.totalCalories)).toBe(true);
        expect(Number.isFinite(metrics.totalProteinG)).toBe(true);
        expect(metrics.proteinDensityPct).toBeGreaterThanOrEqual(0);
        expect(metrics.proteinDensityPct).toBeLessThanOrEqual(100);
        expect(metrics.costPer10gProtein).not.toBeNull();
        expect(metrics.costPer10gProtein!).toBeGreaterThan(0);
      }
    }
  });
});
