import { NextResponse } from "next/server";
import { z } from "zod";
import { scanImagesWithGemini } from "@/lib/gemini-scanner";

export const maxDuration = 60;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const ScanRequestSchema = z.object({
  images: z
    .array(
      z.object({
        base64: z.string().min(20),
        mimeType: z
          .enum(["image/jpeg", "image/png", "image/webp"])
          .default("image/jpeg"),
      })
    )
    .min(1, "Cần ít nhất 1 ảnh để quét.")
    .max(3, "Tối đa 3 ảnh cho mỗi lượt quét."),
  hints: z
    .object({
      userPriceVnd: z.number().nonnegative().nullable().optional(),
      promoType: z
        .enum(["single_price", "promo_price", "buy_x_get_y"])
        .optional(),
      personaMode: z.enum(["gym", "student", "eat_clean"]).optional(),
    })
    .optional(),
});

const MAX_TOTAL_BASE64_CHARS = 3_200_000; // ~2.4MB binary safety limit for Vercel

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ScanRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ??
            "Dữ liệu ảnh gửi lên chưa hợp lệ.",
        },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const totalChars = parsed.data.images.reduce(
      (sum, img) => sum + img.base64.length,
      0
    );
    if (totalChars > MAX_TOTAL_BASE64_CHARS) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Tổng dung lượng ảnh quá lớn. Vui lòng chụp lại hoặc chọn ảnh nhẹ hơn.",
        },
        { status: 413, headers: CORS_HEADERS }
      );
    }

    const { extraction, modelUsed } = await scanImagesWithGemini({
      images: parsed.data.images,
      hints: parsed.data.hints,
    });

    return NextResponse.json(
      {
        ok: true,
        extraction,
        modelUsed,
      },
      { headers: CORS_HEADERS }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "MISSING_GEMINI_API_KEY") {
      return NextResponse.json(
        {
          ok: false,
          code: "MISSING_API_KEY",
          error:
            "Chưa cấu hình GEMINI_API_KEY trên máy chủ. Bạn vẫn có thể trải nghiệm ngay Kệ Hàng Mẫu 1-Click hoặc Chợ Tươi Sống bên dưới!",
        },
        { status: 503, headers: CORS_HEADERS }
      );
    }

    console.error("[/api/scan] error:", err);
    const status = (err as { status?: number })?.status;

    if (status === 429) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "API Key đang tạm vượt giới hạn Free Tier (429). Vui lòng đợi vài giây rồi thử lại.",
        },
        { status: 429, headers: CORS_HEADERS }
      );
    }

    if (status === 401 || status === 403) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "GEMINI_API_KEY chưa hợp lệ hoặc bị từ chối quyền truy cập.",
        },
        { status, headers: CORS_HEADERS }
      );
    }

    if (status === 503 || status === 504) {
      return NextResponse.json(
        {
          ok: false,
          error:
            status === 504
              ? "Kết nối tới Gemini AI phản hồi quá chậm (504). Vui lòng bấm quét lại sau vài giây hoặc dùng Kệ Hàng Mẫu bên dưới."
              : "Máy chủ Gemini AI đang quá tải tạm thời (503). Vui lòng bấm quét lại sau vài giây hoặc dùng Kệ Hàng Mẫu bên dưới.",
        },
        { status, headers: CORS_HEADERS }
      );
    }

    if (status === 404) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Model AI không khả dụng (404). Kiểm tra biến GEMINI_MODEL trong .env.local.",
        },
        { status: 404, headers: CORS_HEADERS }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        error:
          "AI đang bận hoặc ảnh hơi mờ khó đọc nhãn dinh dưỡng. Vui lòng thử chụp rõ hơn hoặc dùng Kệ Hàng Mẫu bên dưới.",
      },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
