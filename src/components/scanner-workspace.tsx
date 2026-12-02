"use client";

import {
  AlertCircle,
  Camera,
  HelpCircle,
  ImagePlus,
  Loader2,
  Sparkles,
  Store,
  Trash2,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { FreshFoodPicker } from "@/components/fresh-food-picker";
import {
  compressImageFile,
  type CompressedImagePayload,
} from "@/lib/image-compress";
import { createAnalyzedProductFromExtraction } from "@/lib/nutrition-math";
import { cn, formatCompactVnd } from "@/lib/utils";
import { useMacroMateStore } from "@/store/use-macromate-store";
import type { PromoType, ScanExtractionResult } from "@/types/macromate";

const QUICK_PRICES = [15000, 25000, 35000, 50000, 75000];

export function ScannerWorkspace() {
  const personaMode = useMacroMateStore((s) => s.personaMode);
  const setCurrentProduct = useMacroMateStore((s) => s.setCurrentProduct);

  const [tab, setTab] = useState<"scan" | "fresh">("scan");
  const [images, setImages] = useState<CompressedImagePayload[]>([]);
  const [compressing, setCompressing] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [quickPrice, setQuickPrice] = useState("");
  const [promoType, setPromoType] = useState<PromoType>("single_price");
  const [showTips, setShowTips] = useState(false);

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg(null);
    setCompressing(true);

    try {
      const remainingSlots = Math.max(0, 3 - images.length);
      const picked = Array.from(files).slice(0, remainingSlots);
      const compressed = await Promise.all(
        picked.map((f) => compressImageFile(f, 1280, 0.82))
      );
      setImages((prev) => [...prev, ...compressed].slice(0, 3));
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Không thể xử lý ảnh đã chọn."
      );
    } finally {
      setCompressing(false);
      if (cameraInputRef.current) cameraInputRef.current.value = "";
      if (galleryInputRef.current) galleryInputRef.current.value = "";
    }
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleScanWithGemini = async () => {
    if (images.length === 0) {
      setErrorMsg("Hãy chụp hoặc tải lên ít nhất 1 ảnh bảng dinh dưỡng.");
      return;
    }

    setErrorMsg(null);
    setScanning(true);

    try {
      const parsedPrice = Number(quickPrice.replace(/\D/g, "")) || null;
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          images: images.map((img) => ({
            base64: img.base64,
            mimeType: img.mimeType,
          })),
          hints: {
            userPriceVnd: parsedPrice,
            promoType,
            personaMode,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(
          data.error ??
            "Không thể quét nhãn lúc này. Vui lòng thử lại hoặc chuyển sang tab Chợ Tươi Sống."
        );
        return;
      }

      const extraction = data.extraction as ScanExtractionResult;
      const priceOverride =
        parsedPrice && parsedPrice > 0
          ? {
              rawPriceVnd: parsedPrice,
              promoType,
              buyX: promoType === "buy_x_get_y" ? 2 : null,
              getY: promoType === "buy_x_get_y" ? 1 : null,
            }
          : null;

      const analyzed = createAnalyzedProductFromExtraction(extraction, {
        source: "ai_scan",
        modelUsed:
          typeof data.modelUsed === "string" ? data.modelUsed : undefined,
        priceOverride,
      });

      setCurrentProduct(analyzed, true);
    } catch {
      setErrorMsg(
        "Lỗi kết nối mạng khi gửi ảnh tới AI. Vui lòng thử lại hoặc dùng tab Chợ Tươi Sống."
      );
    } finally {
      setScanning(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      {/* Mode Tabs */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setTab("scan")}
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition",
            tab === "scan"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-500 hover:text-slate-800"
          )}
        >
          <Camera className="h-4 w-4 text-[#d82d8b]" />
          Quét Siêu Thị (AI)
        </button>

        <button
          type="button"
          onClick={() => setTab("fresh")}
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition",
            tab === "fresh"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-500 hover:text-slate-800"
          )}
        >
          <Store className="h-4 w-4 text-emerald-600" />
          Chợ Tươi Sống
        </button>
      </div>

      {tab === "fresh" ? (
        <div className="mt-3">
          <FreshFoodPicker />
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          {/* Hidden file inputs */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => handleFilesSelected(e.target.files)}
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFilesSelected(e.target.files)}
          />

          {/* Upload / Camera Dropzone */}
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-4">
            <div className="text-center">
              <p className="text-sm font-extrabold text-slate-800">
                Chụp hoặc tải lên 1–3 ảnh sản phẩm
              </p>
              <button
                type="button"
                onClick={() => setShowTips((v) => !v)}
                className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#a50064] hover:underline"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                {showTips
                  ? "Ẩn mẹo chụp rõ 3 bước"
                  : "Xem mẹo chụp rõ để AI đọc chuẩn"}
              </button>
            </div>

            {showTips && (
              <ul className="mt-2.5 space-y-1.5 rounded-xl bg-white/95 px-3 py-2.5 text-xs leading-relaxed text-slate-600 ring-1 ring-slate-200/80">
                <li>
                  <strong className="text-slate-800">
                    1. Bảng thành phần dinh dưỡng
                  </strong>{" "}
                  <span className="font-semibold text-[#a50064]">(bắt buộc)</span>{" "}
                  — chụp rõ bảng dinh dưỡng &amp; danh sách thành phần.
                </li>
                <li>
                  <strong className="text-slate-800">2. Tem giá trên kệ</strong>{" "}
                  <span className="text-slate-400">(tùy chọn)</span> — hoặc bỏ
                  qua rồi gõ nhanh giá bên dưới.
                </li>
                <li>
                  <strong className="text-slate-800">
                    3. Chỗ ghi khối lượng / thể tích thực
                  </strong>{" "}
                  <span className="text-slate-400">(tùy chọn)</span> — chụp thêm
                  nếu bảng chỉ ghi trên 100g/100ml.
                </li>
              </ul>
            )}

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={images.length >= 3 || compressing}
                onClick={() => cameraInputRef.current?.click()}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-50"
              >
                <Camera className="h-4 w-4 text-pink-400" />
                Mở Camera
              </button>

              <button
                type="button"
                disabled={images.length >= 3 || compressing}
                onClick={() => galleryInputRef.current?.click()}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-50 disabled:opacity-50"
              >
                <ImagePlus className="h-4 w-4 text-emerald-600" />
                Chọn ảnh ({images.length}/3)
              </button>
            </div>

            {compressing && (
              <div className="mt-2.5 flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-600">
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang tối ưu dung lượng ảnh...
              </div>
            )}

            {images.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {images.map((img, idx) => (
                  <div
                    key={img.id}
                    className="relative overflow-hidden rounded-xl border border-slate-200 bg-white"
                  >
                    <img
                      src={img.previewUrl}
                      alt={`Ảnh quét ${idx + 1}`}
                      className="h-24 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(img.id)}
                      aria-label="Xóa ảnh"
                      className="absolute top-1 right-1 rounded-full bg-slate-900/75 p-1.5 text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    <div className="bg-slate-900/80 px-1.5 py-0.5 text-[10px] font-medium text-white">
                      {img.originalSizeKB}KB → {img.compressedSizeKB}KB
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Price Numpad & Promo (optional if price tag isn't photographed) */}
          <div className="rounded-2xl bg-slate-50 p-3.5 ring-1 ring-slate-200/80">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="quick-price-input"
                className="text-xs font-bold text-slate-700"
              >
                Gõ nhanh giá (nếu không chụp tem giá)
              </label>
              {quickPrice && (
                <button
                  type="button"
                  onClick={() => setQuickPrice("")}
                  className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Xóa
                </button>
              )}
            </div>

            <div className="mt-2 flex items-center gap-2">
              <input
                id="quick-price-input"
                type="number"
                inputMode="numeric"
                value={quickPrice}
                onChange={(e) => setQuickPrice(e.target.value)}
                placeholder="VD: 32000 đ"
                className="min-h-[46px] min-w-0 w-full flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base font-bold text-slate-900 outline-none focus:border-[#d82d8b]"
              />
              <button
                type="button"
                onClick={() =>
                  setPromoType((p) =>
                    p === "buy_x_get_y" ? "single_price" : "buy_x_get_y"
                  )
                }
                className={cn(
                  "min-h-[46px] shrink-0 whitespace-nowrap rounded-xl px-3 py-2.5 text-xs font-bold transition",
                  promoType === "buy_x_get_y"
                    ? "bg-[#d82d8b] text-white"
                    : "bg-white text-slate-700 ring-1 ring-slate-300"
                )}
              >
                {promoType === "buy_x_get_y" ? "✓ Mua 2 tặng 1" : "+ Mua 2 tặng 1"}
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2">
              {QUICK_PRICES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setQuickPrice(String(p))}
                  className={cn(
                    "rounded-xl px-3 py-1.5 text-[13px] font-bold",
                    Number(quickPrice) === p
                      ? "bg-slate-900 text-white"
                      : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
                  )}
                >
                  {formatCompactVnd(p)}
                </button>
              ))}
            </div>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-2xl bg-rose-50 p-3 text-[13px] text-rose-800 ring-1 ring-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <p className="leading-relaxed">{errorMsg}</p>
            </div>
          )}

          <button
            type="button"
            disabled={scanning || images.length === 0}
            onClick={handleScanWithGemini}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d82d8b] to-[#a50064] py-3.5 text-[15px] font-extrabold text-white shadow-md transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {scanning ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Gemini AI đang bóc tách nhãn...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Phân tích Macro &amp; Giá ngay
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
}
