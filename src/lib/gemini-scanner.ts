import { GoogleGenAI, ThinkingLevel, Type, type Schema } from "@google/genai";
import {
  ScanExtractionZodSchema,
  type PersonaMode,
  type PromoType,
  type ScanExtractionResult,
} from "@/types/macromate";

const GEMINI_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    product_name: { type: Type.STRING },
    brand: { type: Type.STRING, nullable: true },
    category_id: {
      type: Type.STRING,
      enum: [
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
      ],
    },
    confidence: { type: Type.STRING, enum: ["high", "medium", "low"] },
    price_extracted: {
      type: Type.OBJECT,
      properties: {
        found_in_image: { type: Type.BOOLEAN },
        raw_price_vnd: { type: Type.NUMBER, nullable: true },
        promo_type: {
          type: Type.STRING,
          enum: ["single_price", "promo_price", "buy_x_get_y"],
        },
        buy_x: { type: Type.NUMBER, nullable: true },
        get_y: { type: Type.NUMBER, nullable: true },
        price_note: { type: Type.STRING, nullable: true },
      },
      required: ["found_in_image", "promo_type"],
    },
    packaging: {
      type: Type.OBJECT,
      properties: {
        unit_net_amount: { type: Type.NUMBER, nullable: true },
        unit_type: { type: Type.STRING, enum: ["g", "ml"] },
        pack_count: { type: Type.NUMBER },
        needs_pack_confirmation: { type: Type.BOOLEAN },
        common_pack_options: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              unit_net_amount: { type: Type.NUMBER },
              unit_type: { type: Type.STRING, enum: ["g", "ml"] },
              pack_count: { type: Type.NUMBER },
            },
            required: ["label", "unit_net_amount", "unit_type", "pack_count"],
          },
        },
      },
      required: [
        "unit_type",
        "pack_count",
        "needs_pack_confirmation",
        "common_pack_options",
      ],
    },
    nutrition_raw: {
      type: Type.OBJECT,
      properties: {
        basis: {
          type: Type.STRING,
          enum: ["per_100g", "per_100ml", "per_serving", "per_package"],
        },
        serving_size_amount: { type: Type.NUMBER, nullable: true },
        servings_per_pack: { type: Type.NUMBER, nullable: true },
        calories: { type: Type.NUMBER },
        protein_g: { type: Type.NUMBER },
        carbs_g: { type: Type.NUMBER },
        sugar_g: { type: Type.NUMBER, nullable: true },
        fat_g: { type: Type.NUMBER },
        saturated_fat_g: { type: Type.NUMBER, nullable: true },
        sodium_mg: { type: Type.NUMBER, nullable: true },
      },
      required: ["basis", "calories", "protein_g", "carbs_g", "fat_g"],
    },
    ai_insights: {
      type: Type.OBJECT,
      properties: {
        marketing_claims_detected: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        nutri_trap_warning: { type: Type.STRING, nullable: true },
        hidden_bad_fat_signals: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              ingredient: { type: Type.STRING },
              risk_level: { type: Type.STRING, enum: ["high", "moderate"] },
              reason_vi: { type: Type.STRING },
            },
            required: ["ingredient", "risk_level", "reason_vi"],
          },
        },
        short_verdict: { type: Type.STRING },
        healthy_swap_tip: { type: Type.STRING, nullable: true },
      },
      required: ["marketing_claims_detected", "short_verdict"],
    },
  },
  required: [
    "product_name",
    "category_id",
    "confidence",
    "price_extracted",
    "packaging",
    "nutrition_raw",
    "ai_insights",
  ],
};

function buildSystemPrompt(hints?: {
  userPriceVnd?: number | null;
  promoType?: PromoType;
  personaMode?: PersonaMode;
}): string {
  const personaHint =
    hints?.personaMode === "eat_clean"
      ? "Người dùng đang ưu tiên Eat Clean / Kiểm soát đường & chất béo xấu."
      : hints?.personaMode === "student"
        ? "Người dùng là sinh viên muốn tối ưu ngân sách nhưng vẫn đủ chất."
        : "Người dùng đang tập Gym / Thể thao cần tối ưu đạm nạc & chi phí/10g Protein.";

  const priceHint =
    hints?.userPriceVnd && hints.userPriceVnd > 0
      ? `Người dùng đã nhập sẵn giá tham khảo: ${hints.userPriceVnd} VNĐ (loại giá: ${hints.promoType ?? "single_price"}). Nếu ảnh không có tem giá rõ hơn, hãy dùng thông tin giá này.`
      : "Nếu có ảnh tem giá siêu thị (WinMart, BHX, Aeon, Tops Market, Co.opmart...), hãy đọc chính xác giá bán (ưu tiên giá khuyến mãi/giá thành viên) và phát hiện khuyến mãi kiểu 'Mua 2 tặng 1' hoặc 'Mua 1 tặng 1'.";

  return `Bạn là chuyên gia AI trích xuất nhãn thực phẩm và tem giá siêu thị Việt Nam cho ứng dụng MacroMate.
${personaHint}
${priceHint}

NHIỆM VỤ BẮT BUỘC:
1. Đọc chính xác tuyệt đối bảng Thành phần Dinh dưỡng (cả nhãn chính tiếng Việt lẫn nhãn phụ tiếng Việt/tiếng Anh dán trên hàng nhập khẩu).
2. CHÚ Ý CƠ SỞ TÍNH (nutrition_raw.basis):
   - Nếu ghi "Trên 100g" / "per 100g" -> "per_100g".
   - Nếu ghi "Trên 100ml" / "per 100ml" -> "per_100ml".
   - Nếu ghi "Trên 1 khẩu phần (30g)" / "per serving" -> "per_serving" và điền serving_size_amount = 30.
   - Nếu ghi "Trên 1 hộp / 1 gói" -> "per_package".
   - Nếu ghi "kJ" mà thiếu "kcal", quy đổi gần đúng kcal = kJ / 4.184.
   - Chú ý tiếng Việt: "Chất đạm" = protein_g, "Chất béo" = fat_g, "Đường" = sugar_g, "Tinh bột/Gluxit/Carbohydrate" = carbs_g.
   - Nếu bảng dinh dưỡng KHÔNG ghi tách riêng dòng "Đường / Sugar" (chỉ ghi Carbohydrate tổng), BẮT BUỘC trả về sugar_g: null (KHÔNG tự điền 0).
3. QUY CÁCH ĐÓNG GÓI (packaging):
   - Tìm "Khối lượng tịnh" / "Thể tích thực" / "Net weight". Nếu là lốc 4 hộp 180ml -> unit_net_amount = 180, unit_type = "ml", pack_count = 4.
   - Nếu ảnh CHỈ có bảng dinh dưỡng 100g/100ml mà KHÔNG thấy tổng khối lượng tịnh, đặt needs_pack_confirmation = true.
   - Luôn tạo 3-4 common_pack_options phổ biến đúng với loại sản phẩm đó tại Việt Nam (ví dụ sữa: 180ml, Lốc 4x180ml, 1000ml; sữa chua: 100g, Lốc 4x100g; thanh snack: 45g, 90g...).
4. KHÔNG tự tính tiền trên 10g Protein (hệ thống TypeScript sẽ tính chính xác). Chỉ trả về con số thô và viết ai_insights tiếng Việt thật sắc bén, thực tế (chỉ ra bẫy đường ẩn, bẫy khẩu phần nhỏ, hoặc mẹo đổi món rẻ hơn).
5. RADAR SOI TRANS FAT & CHẤT BÉO XẤU ẨN (hidden_bad_fat_signals):
   - Đọc kỹ mục Thành phần (Ingredients) nếu có trong ảnh. Lưu ý ở Việt Nam (Thông tư 29/2023/TT-BYT) chưa bắt buộc ghi dòng Trans Fat, còn nhãn Mỹ <0,5g/khẩu phần nhỏ có thể làm tròn thành "0g Trans Fat".
   - Gắn risk_level = "high" nếu thấy: "Dầu thực vật hydro hóa một phần / Partially hydrogenated oil (PHO)", bảng dinh dưỡng ghi Trans Fat > 0g, hoặc nhãn quảng cáo "0g Trans Fat / Không chất béo chuyển hóa" với khẩu phần nhỏ (<= 30g) nhưng thành phần vẫn có dầu hydro hóa / shortening / non-dairy creamer.
   - Gắn risk_level = "moderate" nếu thấy: "Dầu/mỡ hydro hóa" (không ghi rõ hoàn toàn / Hydrogenated fat/oil), "Shortening", "Bột kem béo / Kem béo thực vật / Non-dairy creamer", "Bơ thực vật / Margarine" (ghi chung chung), "Chất béo thay thế bơ ca cao / Cocoa Butter Substitute (CBS)", hoặc "Dầu cọ tinh luyện" trong bánh kẹo/snack chiên công nghiệp.
   - Nếu phát hiện bất kỳ dấu hiệu nào trên, đưa vào hidden_bad_fat_signals (mỗi món 1 entry ngắn gọn) VÀ nhắc trong nutri_trap_warning. Nếu ảnh không chụp phần Thành phần hoặc hoàn toàn sạch, trả về mảng rỗng [].`;
}

const DEFAULT_MODEL_CHAIN = [
  "gemini-3.5-flash-lite",
  "gemini-3.6-flash",
  "gemini-3.8-flash",
];

/**
 * Gioi han thoi gian cho moi model (18s x 3 model = 54s < maxDuration 60s tren Vercel)
 * de tranh tinh trang 1 model bi treo mang khien ca request dinh 504 ma chua kip failover.
 */
export const DEFAULT_PER_MODEL_TIMEOUT_MS = 18_000;

function getErrorStatus(err: unknown): number | undefined {
  return (err as { status?: number })?.status;
}

function toPositiveNumberOrNull(val: unknown): number | null {
  if (typeof val !== "number" || !Number.isFinite(val) || val <= 0) {
    return null;
  }
  return val;
}

function toPositiveIntOrNull(val: unknown): number | null {
  const num = toPositiveNumberOrNull(val);
  return num === null ? null : Math.max(1, Math.round(num));
}

function toNonNegativeOrZero(val: unknown): number {
  if (typeof val !== "number" || !Number.isFinite(val) || val < 0) {
    return 0;
  }
  return val;
}

function toNonNegativeOrNull(val: unknown): number | null {
  if (val === null || val === undefined) return null;
  if (typeof val !== "number" || !Number.isFinite(val)) return null;
  return val < 0 ? 0 : val;
}

/**
 * Loai bo markdown code fence (```json ... ```) neu model du phong boc JSON trong block.
 */
export function extractJsonText(rawText: string): string {
  const trimmed = rawText.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1].trim() : trimmed;
}

/**
 * Chuan hoa nhe output tho tu Gemini truoc khi dua qua ScanExtractionZodSchema
 * (VD: doi 0 -> null cho unit_net_amount/serving_size_amount/buy_x, ep so nguyen cho pack_count,
 * nhung GIU NGUYEN phan biet giua sugar_g: null vs sugar_g: 0).
 */
export function sanitizeExtractionPayload(raw: unknown): unknown {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return raw;
  }

  const obj = raw as Record<string, unknown>;
  const cloned: Record<string, unknown> = { ...obj };

  if (typeof cloned.product_name === "string") {
    const trimmed = cloned.product_name.trim();
    cloned.product_name = trimmed.length > 0 ? trimmed : "Sản phẩm chưa rõ tên";
  }

  if (cloned.price_extracted && typeof cloned.price_extracted === "object") {
    const p = cloned.price_extracted as Record<string, unknown>;
    cloned.price_extracted = {
      ...p,
      raw_price_vnd: toNonNegativeOrNull(p.raw_price_vnd),
      buy_x: toPositiveIntOrNull(p.buy_x),
      get_y: toPositiveIntOrNull(p.get_y),
    };
  }

  if (cloned.packaging && typeof cloned.packaging === "object") {
    const pkg = cloned.packaging as Record<string, unknown>;
    const rawOptions = Array.isArray(pkg.common_pack_options)
      ? pkg.common_pack_options
      : [];
    const cleanOptions = rawOptions
      .filter((opt): opt is Record<string, unknown> => {
        if (!opt || typeof opt !== "object") return false;
        const o = opt as Record<string, unknown>;
        return (
          typeof o.label === "string" &&
          o.label.trim().length > 0 &&
          typeof o.unit_net_amount === "number" &&
          Number.isFinite(o.unit_net_amount) &&
          o.unit_net_amount > 0
        );
      })
      .map((o) => ({
        ...o,
        label: String(o.label).trim(),
        pack_count: toPositiveIntOrNull(o.pack_count) ?? 1,
      }));

    cloned.packaging = {
      ...pkg,
      unit_net_amount: toPositiveNumberOrNull(pkg.unit_net_amount),
      pack_count: toPositiveIntOrNull(pkg.pack_count) ?? 1,
      common_pack_options: cleanOptions,
    };
  }

  if (cloned.nutrition_raw && typeof cloned.nutrition_raw === "object") {
    const n = cloned.nutrition_raw as Record<string, unknown>;
    cloned.nutrition_raw = {
      ...n,
      serving_size_amount: toPositiveNumberOrNull(n.serving_size_amount),
      servings_per_pack: toPositiveNumberOrNull(n.servings_per_pack),
      calories: toNonNegativeOrZero(n.calories),
      protein_g: toNonNegativeOrZero(n.protein_g),
      carbs_g: toNonNegativeOrZero(n.carbs_g),
      sugar_g: toNonNegativeOrNull(n.sugar_g),
      fat_g: toNonNegativeOrZero(n.fat_g),
      saturated_fat_g: toNonNegativeOrNull(n.saturated_fat_g),
      sodium_mg: toNonNegativeOrNull(n.sodium_mg),
    };
  }

  if (cloned.ai_insights && typeof cloned.ai_insights === "object") {
    const ins = cloned.ai_insights as Record<string, unknown>;
    const rawSignals = Array.isArray(ins.hidden_bad_fat_signals)
      ? ins.hidden_bad_fat_signals
      : [];
    const cleanSignals = rawSignals.filter((s) => {
      if (!s || typeof s !== "object") return false;
      const item = s as Record<string, unknown>;
      return (
        typeof item.ingredient === "string" &&
        item.ingredient.trim().length > 0 &&
        typeof item.reason_vi === "string" &&
        item.reason_vi.trim().length > 0
      );
    });

    const rawVerdict =
      typeof ins.short_verdict === "string" ? ins.short_verdict.trim() : "";

    cloned.ai_insights = {
      ...ins,
      hidden_bad_fat_signals: cleanSignals,
      short_verdict:
        rawVerdict.length > 0
          ? rawVerdict
          : "Đã bóc tách thông số dinh dưỡng từ nhãn sản phẩm.",
    };
  }

  return cloned;
}

export function parseAndValidateExtraction(rawText: string): ScanExtractionResult {
  const jsonText = extractJsonText(rawText);
  const parsedJson = JSON.parse(jsonText);
  const sanitized = sanitizeExtractionPayload(parsedJson);
  return ScanExtractionZodSchema.parse(sanitized);
}

async function generateWithTimeout(
  ai: GoogleGenAI,
  request: Parameters<GoogleGenAI["models"]["generateContent"]>[0],
  timeoutMs: number
) {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    return await ai.models.generateContent({
      ...request,
      config: {
        ...request.config,
        abortSignal: controller.signal,
      },
    });
  } catch (err) {
    if (timedOut) {
      const timeoutErr = new Error(
        `Model ${request.model} quá thời gian chờ (${timeoutMs}ms).`
      ) as Error & { status?: number };
      timeoutErr.status = 504;
      throw timeoutErr;
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function scanImagesWithGemini(params: {
  images: Array<{ base64: string; mimeType: string }>;
  hints?: {
    userPriceVnd?: number | null;
    promoType?: PromoType;
    personaMode?: PersonaMode;
  };
  timeoutMs?: number;
}): Promise<{ extraction: ScanExtractionResult; modelUsed: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "your_google_gemini_api_key_here") {
    throw new Error("MISSING_GEMINI_API_KEY");
  }

  const envTimeout = Number(process.env.GEMINI_MODEL_TIMEOUT_MS);
  const perModelTimeoutMs =
    params.timeoutMs ??
    (Number.isFinite(envTimeout) && envTimeout >= 3000
      ? envTimeout
      : DEFAULT_PER_MODEL_TIMEOUT_MS);

  const customModel = process.env.GEMINI_MODEL?.trim();
  const modelsToTry = Array.from(
    new Set(
      customModel
        ? [customModel, ...DEFAULT_MODEL_CHAIN]
        : DEFAULT_MODEL_CHAIN
    )
  );

  const ai = new GoogleGenAI({ apiKey });
  const parts = [
    ...params.images.map((img) => ({
      inlineData: {
        data: img.base64,
        mimeType: img.mimeType,
      },
    })),
    {
      text: "Hãy trích xuất đầy đủ thông tin nhãn dinh dưỡng, quy cách đóng gói và tem giá từ các ảnh trên theo đúng JSON schema.",
    },
  ];

  const systemInstruction = buildSystemPrompt(params.hints);
  let lastError: unknown = null;

  for (let idx = 0; idx < modelsToTry.length; idx++) {
    const model = modelsToTry[idx];
    const startedAt = Date.now();
    try {
      const response = await generateWithTimeout(
        ai,
        {
          model,
          contents: [{ role: "user", parts }],
          config: {
            systemInstruction,
            temperature: 0.1,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.LOW,
            },
            responseMimeType: "application/json",
            responseSchema: GEMINI_RESPONSE_SCHEMA,
          },
        },
        perModelTimeoutMs
      );

      const rawText = response.text;
      if (!rawText) {
        throw new Error("Gemini trả về nội dung rỗng.");
      }

      const validated = parseAndValidateExtraction(rawText);
      return { extraction: validated, modelUsed: model };
    } catch (err) {
      lastError = err;
      const status = getErrorStatus(err);
      const msg = err instanceof Error ? err.message.toLowerCase() : "";

      // Neu API key khong hop le hoac bi chan quyen thi dung ngay
      if (status === 401 || status === 403) {
        throw err;
      }

      // Neu model du phong khong ho tro thinkingConfig -> thu lai ngay model do khong can thinkingConfig
      if (status === 400 && msg.includes("thinking")) {
        try {
          const fallbackResp = await generateWithTimeout(
            ai,
            {
              model,
              contents: [{ role: "user", parts }],
              config: {
                systemInstruction,
                temperature: 0.1,
                responseMimeType: "application/json",
                responseSchema: GEMINI_RESPONSE_SCHEMA,
              },
            },
            perModelTimeoutMs
          );
          const rawText = fallbackResp.text;
          if (rawText) {
            const validated = parseAndValidateExtraction(rawText);
            return { extraction: validated, modelUsed: model };
          }
        } catch (retryErr) {
          lastError = retryErr;
        }
      }

      console.warn(
        `[gemini-scanner] model=${model} failed in ${Date.now() - startedAt}ms (status=${status ?? "unknown"}), failing over...`
      );
      if (idx < modelsToTry.length - 1) {
        await new Promise((r) => setTimeout(r, 250));
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Không thể phân tích ảnh qua Gemini AI.");
}
