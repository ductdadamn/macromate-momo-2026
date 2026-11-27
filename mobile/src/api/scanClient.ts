import * as ImageManipulator from "expo-image-manipulator";
import type {
  PersonaMode,
  PromoType,
  ScanExtractionResult,
} from "../core/types/macromate";

const DEFAULT_API_BASE = "https://macromate-momo.vercel.app";

export function getApiBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
  if (!fromEnv) return DEFAULT_API_BASE;
  return fromEnv.replace(/\/+$/, "");
}

export interface MobilePickedImage {
  id: string;
  uri: string;
  base64: string;
}

export async function compressMobileImage(
  uri: string
): Promise<MobilePickedImage> {
  const result = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: 1280 } }],
    {
      compress: 0.82,
      format: ImageManipulator.SaveFormat.JPEG,
      base64: true,
    }
  );

  if (!result.base64) {
    throw new Error("Không thể mã hóa ảnh để gửi lên AI.");
  }

  return {
    id: `mimg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    uri: result.uri,
    base64: result.base64,
  };
}

export async function scanImagesViaApi(params: {
  images: MobilePickedImage[];
  hints?: {
    userPriceVnd?: number | null;
    promoType?: PromoType;
    personaMode?: PersonaMode;
  };
}): Promise<{ extraction: ScanExtractionResult; modelUsed?: string }> {
  const endpoint = `${getApiBaseUrl()}/api/scan`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      images: params.images.map((img) => ({
        base64: img.base64,
        mimeType: "image/jpeg",
      })),
      hints: params.hints,
    }),
  });

  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(
      data.error ?? "Không thể phân tích nhãn lúc này. Vui lòng thử lại."
    );
  }

  return {
    extraction: data.extraction as ScanExtractionResult,
    modelUsed: typeof data.modelUsed === "string" ? data.modelUsed : undefined,
  };
}
