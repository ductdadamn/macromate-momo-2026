import { describe, expect, it } from "vitest";
import { JUDGE_DEMO_SCENARIOS } from "@/data/judge-demo-items";
import { compareProducts } from "@/lib/compare-engine";

describe("compareProducts", () => {
  it("picks Greek yogurt over sugary yogurt drink and calculates monthly savings", () => {
    const yogurtPair = JUDGE_DEMO_SCENARIOS[0].items.map((i) => i.product);
    const res = compareProducts(yogurtPair, "gym");

    expect(res.overallWinnerId).toBe("demo-greek-yogurt");
    expect(res.economicKingId).toBe("demo-greek-yogurt");
    expect(res.cleanProteinKingId).toBe("demo-greek-yogurt");
    expect(res.monthlySavingsVnd).toBeGreaterThan(2500000);
  });

  it("rewards Buy 2 Get 1 Soy Milk over regular Dairy Milk", () => {
    const promoPair = JUDGE_DEMO_SCENARIOS[2].items.map((i) => i.product);
    const res = compareProducts(promoPair, "student");

    expect(res.overallWinnerId).toBe("demo-soymilk-promo");
    expect(res.economicKingId).toBe("demo-soymilk-promo");
    expect(res.monthlySavingsVnd).toBeGreaterThan(700000);
  });

  it("shows fresh market chicken breast beating packaged chicken sausage", () => {
    const marketPair = JUDGE_DEMO_SCENARIOS[3].items.map((i) => i.product);
    const res = compareProducts(marketPair, "gym");

    expect(res.overallWinnerId).toBe("demo-fresh-chicken-breast");
    expect(res.monthlySavingsVnd).toBeGreaterThan(1000000);
  });
});
