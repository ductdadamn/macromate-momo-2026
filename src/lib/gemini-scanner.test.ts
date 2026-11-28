import { describe, expect, it } from "vitest";
import {
  extractJsonText,
  parseAndValidateExtraction,
  sanitizeExtractionPayload,
} from "@/lib/gemini-scanner";

const VALID_RAW_PAYLOAD = {
  product_name: "Sữa Đậu Nành Không Đường",
  brand: "Fami",
  category_id: "eggs_tofu_plant",
  confidence: "high",
  price_extracted: {
    found_in_image: true,
    raw_price_vnd: 24000,
    promo_type: "buy_x_get_y",
    buy_x: 2,
    get_y: 1,
    price_note: "Mua 2 tặng 1",
  },
  packaging: {
    unit_net_amount: 180,
    unit_type: "ml",
    pack_count: 4,
    needs_pack_confirmation: false,
    common_pack_options: [
      { label: "Hộp 180ml", unit_net_amount: 180, unit_type: "ml", pack_count: 1 },
    ],
  },
  nutrition_raw: {
    basis: "per_100ml",
    serving_size_amount: 180,
    servings_per_pack: 1,
    calories: 38,
    protein_g: 3.4,
    carbs_g: 1.8,
    sugar_g: null,
    fat_g: 1.9,
    saturated_fat_g: 0.3,
    sodium_mg: 30,
  },
  ai_insights: {
    marketing_claims_detected: ["Không đường"],
    nutri_trap_warning: null,
    hidden_bad_fat_signals: [],
    short_verdict: "Nguồn đạm thực vật kinh tế.",
    healthy_swap_tip: null,
  },
};

describe("extractJsonText", () => {
  it("strips markdown json code fences safely", () => {
    const wrapped = "```json\n{\"ok\":true}\n```";
    expect(extractJsonText(wrapped)).toBe('{"ok":true}');
  });

  it("returns plain json unchanged", () => {
    expect(extractJsonText('  {"a":1}  ')).toBe('{"a":1}');
  });
});

describe("parseAndValidateExtraction & sanitizeExtractionPayload", () => {
  it("normalizes zero unit_net_amount/serving_size/buy_x to null instead of failing Zod", () => {
    const quirkyPayload = {
      ...VALID_RAW_PAYLOAD,
      price_extracted: {
        ...VALID_RAW_PAYLOAD.price_extracted,
        promo_type: "single_price",
        buy_x: 0,
        get_y: 0,
      },
      packaging: {
        ...VALID_RAW_PAYLOAD.packaging,
        unit_net_amount: 0,
        pack_count: 0,
        common_pack_options: [
          { label: "Invalid 0ml", unit_net_amount: 0, unit_type: "ml", pack_count: 1 },
          { label: "Hộp 180ml", unit_net_amount: 180, unit_type: "ml", pack_count: 1.2 },
        ],
      },
      nutrition_raw: {
        ...VALID_RAW_PAYLOAD.nutrition_raw,
        serving_size_amount: 0,
        servings_per_pack: 0,
      },
    };

    const parsed = parseAndValidateExtraction(JSON.stringify(quirkyPayload));
    expect(parsed.price_extracted.buy_x).toBeNull();
    expect(parsed.price_extracted.get_y).toBeNull();
    expect(parsed.packaging.unit_net_amount).toBeNull();
    expect(parsed.packaging.pack_count).toBe(1);
    expect(parsed.packaging.common_pack_options).toHaveLength(1);
    expect(parsed.packaging.common_pack_options[0].pack_count).toBe(1);
    expect(parsed.nutrition_raw.serving_size_amount).toBeNull();
    expect(parsed.nutrition_raw.servings_per_pack).toBeNull();
  });

  it("preserves sugar_g null vs explicit 0 distinction", () => {
    const withNull = parseAndValidateExtraction(JSON.stringify(VALID_RAW_PAYLOAD));
    expect(withNull.nutrition_raw.sugar_g).toBeNull();

    const withZero = parseAndValidateExtraction(
      JSON.stringify({
        ...VALID_RAW_PAYLOAD,
        nutrition_raw: { ...VALID_RAW_PAYLOAD.nutrition_raw, sugar_g: 0 },
      })
    );
    expect(withZero.nutrition_raw.sugar_g).toBe(0);
  });

  it("handles fenced JSON and filters malformed bad fat signals", () => {
    const payload = {
      ...VALID_RAW_PAYLOAD,
      ai_insights: {
        ...VALID_RAW_PAYLOAD.ai_insights,
        hidden_bad_fat_signals: [
          { ingredient: "", risk_level: "moderate", reason_vi: "Empty name" },
          {
            ingredient: "Shortening",
            risk_level: "moderate",
            reason_vi: "Không rõ mức độ hydro hóa",
          },
        ],
      },
    };

    const parsed = parseAndValidateExtraction(
      "```json\n" + JSON.stringify(payload) + "\n```"
    );
    expect(parsed.ai_insights.hidden_bad_fat_signals).toHaveLength(1);
    expect(parsed.ai_insights.hidden_bad_fat_signals?.[0].ingredient).toBe(
      "Shortening"
    );
  });

  it("returns primitive inputs unchanged in sanitizeExtractionPayload", () => {
    expect(sanitizeExtractionPayload(null)).toBeNull();
    expect(sanitizeExtractionPayload("raw")).toBe("raw");
  });
});

