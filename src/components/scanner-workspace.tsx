"use client";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Camera,
  FlaskConical,
  HelpCircle,
  ImagePlus,
  Loader2,
  ScanLine,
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

type ScanStep = "photo" | "price" | "fresh";

export function ScannerWorkspace({ openSamples }: { openSamples: () => void }) {
  const personaMode = useMacroMateStore((s) => s.personaMode);
  const setCurrentProduct = useMacroMateStore((s) => s.setCurrentProduct);

  const [step, setStep] = useState<ScanStep>("photo");
  const [images, setImages] = useState<CompressedImagePayload[]>([]);
  const [compressing, setCompressing] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [quickPrice, setQuickPrice] = useState("");
  const [promoType, setPromoType] = useState<PromoType>("single_price");

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const stepHeading = useRef<HTMLHeadingElement>(null);

  function goTo(next: ScanStep) {
    if (next === step) return;
    setStep(next);
    requestAnimationFrame(() => stepHeading.current?.focus());
  }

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
            "Không thể quét nhãn lúc này. Hãy thử lại hoặc dùng Kệ Hàng Mẫu bên dưới."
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
        "Lỗi kết nối mạng khi gửi ảnh tới AI. Bạn vẫn có thể thử Kệ Hàng Mẫu 1-Click bên dưới."
      );
    } finally {
      setScanning(false);
    }
  };

  const errorNotice = errorMsg && (
    <div role="alert" className="flex items-start gap-2 rounded-2xl bg-rose-50 p-3 text-sm text-rose-900 ring-1 ring-rose-200">
      <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <p>{errorMsg}</p>
    </div>
  );

  return (
    <section aria-labelledby="scanner-heading" className="space-y-4">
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

      {step === "fresh" ? (
        <div data-appear className="paper-panel mx-auto max-w-3xl space-y-4 p-4 sm:p-6">
          <button type="button" onClick={() => goTo("photo")} className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-[var(--accent)] hover:underline">
            <ArrowLeft aria-hidden="true" className="size-4" />
            Quay về quét nhãn
          </button>
          <h1 id="scanner-heading" ref={stepHeading} tabIndex={-1} className="text-3xl font-black tracking-tight focus:outline-none sm:text-4xl">
            Chợ Tươi Sống
          </h1>
          <FreshFoodPicker />
        </div>
      ) : step === "price" ? (
        <div data-appear className="paper-panel mx-auto max-w-2xl space-y-5 p-4 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => goTo("photo")}
              disabled={scanning}
              className="inline-flex min-h-10 items-center gap-2 rounded-full px-2 text-sm font-extrabold text-[var(--accent)] hover:bg-[#f7f5ef] disabled:opacity-50"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Quay lại ảnh
            </button>
            <p className="rounded-full bg-[#fff0e5] px-3 py-1.5 text-xs font-extrabold text-[var(--accent)]">
              Bước 2/2
            </p>
          </div>

          <div>
            <h1 id="scanner-heading" ref={stepHeading} tabIndex={-1} className="text-3xl font-black tracking-tight focus:outline-none sm:text-[2.6rem]">
              Giá của sản phẩm
            </h1>
            <p className="mt-1 text-sm leading-relaxed text-[#5f6259]">
              Nhập giá nếu bạn chưa chụp tem. Bạn có thể để trống và phân tích ngay.
            </p>
          </div>

          <div className="flex flex-wrap gap-2" aria-label="Ảnh đã chọn">
            {images.map((img, idx) => (
              <img
                key={img.id}
                src={img.previewUrl}
                alt={`Ảnh sản phẩm ${idx + 1}`}
                className="size-14 rounded-xl border border-[#e2e5f1] object-cover sm:size-16"
              />
            ))}
          </div>

          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (!scanning) void handleScanWithGemini();
            }}
          >
            <fieldset disabled={scanning} className="space-y-3 rounded-2xl bg-[#f7f5ef] p-3 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="quick-price-input" className="text-sm font-extrabold">
                  Giá tại kệ <span className="font-medium text-[#5f6259]">(tùy chọn)</span>
                </label>
                {quickPrice && (
                  <button type="button" onClick={() => setQuickPrice("")} className="inline-flex min-h-9 items-center gap-1 text-sm font-bold text-rose-700 hover:underline">
                    <Trash2 aria-hidden="true" className="size-4" />
                    Xóa giá
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  id="quick-price-input"
                  type="number"
                  inputMode="numeric"
                  value={quickPrice}
                  onChange={(e) => setQuickPrice(e.target.value)}
                  placeholder="VD: 32000 đ"
                  className="min-h-12 min-w-0 flex-1 rounded-xl border border-[#d7d4cb] bg-white px-3 text-base font-bold placeholder:text-[#667095]"
                />
                <button
                  type="button"
                  aria-pressed={promoType === "buy_x_get_y"}
                  onClick={() => setPromoType((value) => value === "buy_x_get_y" ? "single_price" : "buy_x_get_y")}
                  className={cn(
                    "min-h-12 shrink-0 rounded-xl border px-2.5 text-xs font-extrabold sm:px-4 sm:text-sm",
                    promoType === "buy_x_get_y"
                      ? "border-[var(--accent)] bg-[var(--action)] text-white"
                      : "border-[#d7d4cb] bg-white text-[var(--ink)]"
                  )}
                >
                  Mua 2 tặng 1
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {QUICK_PRICES.map((price) => (
                  <button
                    key={price}
                    type="button"
                    aria-pressed={Number(quickPrice) === price}
                    onClick={() => setQuickPrice(String(price))}
                    className={cn(
                      "min-h-10 rounded-full border px-3 text-sm font-extrabold",
                      Number(quickPrice) === price
                        ? "border-[var(--accent)] bg-[var(--action)] text-white"
                        : "border-[#e2ded5] bg-white hover:border-[var(--accent)]"
                    )}
                  >
                    {formatCompactVnd(price)}
                  </button>
                ))}
              </div>
            </fieldset>
            {errorNotice}
            <button
              type="submit"
              disabled={scanning || images.length === 0}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--action)] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[#484c3f] disabled:opacity-60"
            >
              {scanning ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : <ArrowRight aria-hidden="true" className="size-4" />}
              {scanning ? "Đang đọc nhãn dinh dưỡng…" : "Phân tích dinh dưỡng và giá"}
            </button>
          </form>
        </div>
      ) : (
        <>
          <div data-appear className="scan-cinnamon-hero grid overflow-hidden rounded-[32px] bg-[#ead0b9] text-[#553523] md:grid-cols-[0.94fr_1.06fr]">
            <div className="px-6 py-8 sm:px-10 sm:py-12">
              <p className="inline-flex items-center gap-1.5 rounded-full border border-[#9f7352]/40 px-3 py-1.5 text-xs font-bold text-[#553523]">
                <ScanLine aria-hidden="true" className="size-4" />
                Bước 1/2 · Ảnh nhãn
              </p>
              <h1
                id="scanner-heading"
                ref={stepHeading}
                tabIndex={-1}
                className="mt-3 max-w-[17ch] text-[clamp(2.15rem,5vw,3.8rem)] leading-[1.05] font-extrabold tracking-[-0.045em] focus:outline-none"
              >
                <span className="text-[#553523]">Quét nhãn.</span> <span className="block text-[#7b442b]">Tính tiền đạm.</span>
              </h1>
              <p className="mt-5 max-w-[27rem] text-sm leading-relaxed text-[#553523] sm:text-base">
                Chụp bảng dinh dưỡng và tem giá để so chi phí cho mỗi 10 g đạm.
              </p>
            </div>
            <div className="flex min-w-0 flex-col bg-[#664632]">
              <div className="relative min-h-52 flex-1 overflow-hidden sm:min-h-64">
                {images.length > 0 ? (
                  <img src={images[images.length - 1].previewUrl} alt="Xem trước ảnh nhãn mới nhất" className="absolute inset-0 size-full object-cover" />
                ) : (
                  <img src="/scan-groceries-cinnamon.png" alt="" className="absolute inset-0 size-full object-cover" />
                )}
              </div>
              <div className="capture-dock grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-2 py-4">
                <button type="button" aria-label="Chọn ảnh" disabled={images.length >= 3 || compressing} onClick={() => galleryInputRef.current?.click()} className="flex min-h-11 min-w-0 flex-col items-center justify-center gap-1 rounded-[26px] px-1 text-xs font-bold text-[var(--ink)] hover:bg-[#ebe9e2] disabled:opacity-60">
                  <ImagePlus aria-hidden="true" className="size-5 text-[var(--accent)]" /> Chọn ảnh
                </button>
                <button type="button" aria-label="Mở Camera" disabled={images.length >= 3 || compressing} onClick={() => cameraInputRef.current?.click()} className="group flex flex-col items-center gap-1 rounded-[26px] px-1 text-xs font-bold text-[var(--ink)] disabled:opacity-60">
                  <span className="flex shutter-ring size-18 items-center justify-center rounded-full border-2 border-[#f5e6d6] p-1.5">
                    <span className="flex size-full items-center justify-center rounded-full bg-[#f5e6d6] text-[#553523] transition-colors group-hover:bg-[#fff4e8]">
                      <Camera aria-hidden="true" className="size-5" />
                    </span>
                  </span>
                  Chụp ảnh
                </button>
                <p aria-live="polite" className="text-center text-xs font-semibold text-[#5f6259]">
                  <span className="block text-lg leading-tight font-extrabold tabular-nums text-[var(--ink)]">{images.length}/3</span>
                  Ảnh đã chọn
                </p>
              </div>
            </div>
          </div>
          {compressing && (
            <p role="status" className="flex items-center gap-2 rounded-xl bg-white p-3 text-sm font-semibold">
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              Đang tối ưu dung lượng ảnh…
            </p>
          )}
          {errorNotice}

          {images.length > 0 && (
            <div className="paper-panel flex flex-wrap items-center justify-between gap-3 p-3.5 sm:p-4">
              <div className="flex flex-wrap gap-2">
                {images.map((img, idx) => (
                  <div key={img.id} className="relative w-17 overflow-hidden rounded-xl border border-[#e1e5f5] bg-white sm:w-20">
                    <img src={img.previewUrl} alt={`Ảnh quét ${idx + 1}`} className="h-16 w-full object-cover sm:h-18" />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(img.id)}
                      aria-label={`Xóa ảnh ${idx + 1}`}
                      className="absolute top-1 right-1 flex size-8 items-center justify-center rounded-full bg-[var(--ink)] text-white"
                    >
                      <X aria-hidden="true" className="size-4" />
                    </button>
                    <span className="block px-1 py-0.5 text-center text-[9px] font-semibold text-[#5f6259]">
                      {img.originalSizeKB} → {img.compressedSizeKB} KB
                    </span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                disabled={compressing}
                onClick={() => goTo("price")}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--action)] px-5 text-sm font-extrabold text-white hover:bg-[#484c3f] disabled:opacity-60 sm:w-fit"
              >
                Tiếp tục đến giá
                <ArrowRight aria-hidden="true" className="size-4" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-x-3 gap-y-1 border-y border-[#e8e5df] px-1 py-1.5 sm:grid-cols-3 sm:gap-x-5">
            <button
              type="button"
              onClick={() => goTo("fresh")}
              className="section-shortcut flex min-h-12 items-center gap-2 rounded-lg px-1 text-left text-sm font-extrabold hover:text-[var(--accent)] sm:px-2"
            >
              <Store aria-hidden="true" className="size-[18px] shrink-0 text-[var(--accent)]" />
              Chợ Tươi Sống
              <ArrowUpRight aria-hidden="true" className="ml-auto hidden size-4 shrink-0 sm:block" />
            </button>
            <button
              type="button"
              onClick={openSamples}
              className="section-shortcut flex min-h-12 items-center gap-2 rounded-lg px-1 text-left text-sm font-extrabold hover:text-[var(--accent)] sm:px-2"
            >
              <FlaskConical aria-hidden="true" className="size-[18px] shrink-0 text-[#a84921]" />
              Mở kệ hàng mẫu
              <ArrowUpRight aria-hidden="true" className="ml-auto hidden size-4 shrink-0 sm:block" />
            </button>
            <details className="group col-span-2 sm:col-span-1">
              <summary className="section-shortcut flex min-h-12 cursor-pointer list-none items-center gap-2 rounded-lg px-1 text-sm font-extrabold hover:text-[var(--accent)] sm:px-2">
                <HelpCircle aria-hidden="true" className="size-[18px] shrink-0 text-[var(--accent)]" />
                Mẹo chụp ảnh
              </summary>
              <ul className="mb-2 list-disc space-y-1.5 pl-6 text-sm leading-relaxed text-[#5f6259]">
                <li>Bắt buộc có ảnh chụp rõ bảng thành phần dinh dưỡng.</li>
                <li>Chụp thêm tem giá hoặc nhập giá ở bước tiếp theo.</li>
                <li>Nếu bảng ghi theo 100 g hoặc 100 ml, hãy chụp thêm khối lượng tịnh.</li>
              </ul>
            </details>
          </div>
        </>
      )}
    </section>
  );
}
