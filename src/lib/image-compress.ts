export interface CompressedImagePayload {
  id: string;
  base64: string;
  mimeType: "image/jpeg";
  originalSizeKB: number;
  compressedSizeKB: number;
  width: number;
  height: number;
  previewUrl: string;
}

function loadBitmapFallback(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Không thể đọc định dạng ảnh này."));
    };
    img.src = url;
  });
}

/**
 * Nen va resize anh ve canh dai <= 1280px (JPEG 0.82) ngay tren trinh duyet
 * de tranh gioi han 4.5MB payload cua Vercel Serverless va tang toc upload 4G trong sieu thi.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 1280,
  quality = 0.82
): Promise<CompressedImagePayload> {
  const originalSizeKB = Math.max(1, Math.round(file.size / 1024));

  let source: ImageBitmap | HTMLImageElement;
  let origWidth: number;
  let origHeight: number;

  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      source = bitmap;
      origWidth = bitmap.width;
      origHeight = bitmap.height;
    } catch {
      const img = await loadBitmapFallback(file);
      source = img;
      origWidth = img.naturalWidth;
      origHeight = img.naturalHeight;
    }
  } else {
    const img = await loadBitmapFallback(file);
    source = img;
    origWidth = img.naturalWidth;
    origHeight = img.naturalHeight;
  }

  const maxSide = Math.max(origWidth, origHeight);
  const ratio = maxSide > maxDimension ? maxDimension / maxSide : 1;
  const targetWidth = Math.max(1, Math.round(origWidth * ratio));
  const targetHeight = Math.max(1, Math.round(origHeight * ratio));

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    if ("close" in source) source.close();
    throw new Error("Trình duyệt không hỗ trợ xử lý ảnh Canvas.");
  }

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(source, 0, 0, targetWidth, targetHeight);

  if ("close" in source) {
    source.close();
  }

  const dataUrl = canvas.toDataURL("image/jpeg", quality);
  const base64 = dataUrl.split(",")[1] ?? "";
  const compressedBytes = Math.ceil((base64.length * 3) / 4);
  const compressedSizeKB = Math.max(1, Math.round(compressedBytes / 1024));

  return {
    id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    base64,
    mimeType: "image/jpeg",
    originalSizeKB,
    compressedSizeKB,
    width: targetWidth,
    height: targetHeight,
    previewUrl: dataUrl,
  };
}
