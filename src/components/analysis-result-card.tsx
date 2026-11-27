"use client";

import {
  AlertTriangle,
  Check,
  Info,
  Scale,
  ShoppingBag,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CATEGORY_BENCHMARKS } from "@/data/category-benchmarks";
import { getEffectiveProductMetrics } from "@/lib/nutrition-math";
import { cn, formatVnd, getGradeStyle } from "@/lib/utils";
import { useMacroMateStore } from "@/store/use-macromate-store";
import type { AnalyzedProduct, PackOption, PromoType } from "@/types/macromate";

interface AnalysisResultCardProps {
  product: AnalyzedProduct;
  isCurrent?: boolean;
}

export function AnalysisResultCard({
  product,
  isCurrent = true,
}: AnalysisResultCardProps) {
  const router = useRouter();
  const hydrated = useMacroMateStore((s) => s._hasHydrated);
  const personaMode = useMacroMateStore((s) => s.personaMode);
  const updateCurrentPriceOverride = useMacroMateStore(
    (s) => s.updateCurrentPriceOverride
  );
  const updateCurrentPackOverride = useMacroMateStore(
    (s) => s.updateCurrentPackOverride
  );
  const addToCompare = useMacroMateStore((s) => s.addToCompare);
  const addToPocket = useMacroMateStore((s) => s.addToPocket);
  const clearCurrentProduct = useMacroMateStore((s) => s.clearCurrentProduct);

  const [justAddedPocket, setJustAddedPocket] = useState(false);
  const [justAddedCompare, setJustAddedCompare] = useState(false);
  const [customPackInput, setCustomPackInput] = useState("");
  const [customPriceInput, setCustomPriceInput] = useState("");
  const [editingPrice, setEditingPrice] = useState(false);

  const activePersona = hydrated ? personaMode : "gym";
  const metrics = getEffectiveProductMetrics(product, activePersona);
  const gradeStyle = getGradeStyle(metrics.grade);
  const benchmark = CATEGORY_BENCHMARKS[product.extraction.category_id];

  const handleSelectPackChip = (opt: PackOption) => {
    if (!isCurrent) return;
    updateCurrentPackOverride({
      unitNetAmount: opt.unit_net_amount,
      unitType: opt.unit_type,
      packCount: opt.pack_count,
      label: opt.label,
    });
  };

  const handleApplyCustomWeight = () => {
    const val = Number(customPackInput.replace(/\D/g, ""));
    if (!val || val <= 0 || !isCurrent) return;
    updateCurrentPackOverride({
      unitNetAmount: val,
      unitType: metrics.unitType,
      packCount: 1,
      label: `${val}${metrics.unitType}`,
    });
    setCustomPackInput("");
  };

  const handleApplyPromo = (promoType: PromoType, buyX?: number, getY?: number) => {
    if (!isCurrent) return;
    const basePrice = metrics.rawPriceVnd > 0 ? metrics.rawPriceVnd : 25000;
    updateCurrentPriceOverride({
      rawPriceVnd: basePrice,
      promoType,
      buyX: buyX ?? null,
      getY: getY ?? null,
    });
  };

  const handleSaveCustomPrice = () => {
    const val = Number(customPriceInput.replace(/\D/g, ""));
    if (!val || val <= 0 || !isCurrent) {
      setEditingPrice(false);
      return;
    }
    updateCurrentPriceOverride({
      rawPriceVnd: val,
      promoType: metrics.promoType,
      buyX: metrics.buyX,
      getY: metrics.getY,
    });
    setEditingPrice(false);
    setCustomPriceInput("");
  };

  const handleAddCompare = () => {
    addToCompare(product);
    setJustAddedCompare(true);
    setTimeout(() => setJustAddedCompare(false), 1800);
  };

  const handleAddPocket = () => {
    addToPocket(product);
    setJustAddedPocket(true);
    setTimeout(() => setJustAddedPocket(false), 1800);
  };

  const formatModelLabel = (modelId?: string): string => {
    if (!modelId) return "Gemini Vision AI";
    return modelId
      .split("-")
      .map((part) => {
        if (part.toLowerCase() === "gemini") return "Gemini";
        if (part.toLowerCase() === "flash") return "Flash";
        if (part.toLowerCase() === "lite") return "Lite";
        if (part.toLowerCase() === "pro") return "Pro";
        return part;
      })
      .join(" ");
  };

  const { ai_insights, packaging, nutrition_raw } = product.extraction;
  const sourceBadge =
    product.source === "ai_scan"
      ? formatModelLabel(product.modelUsed)
      : product.source === "fresh_market"
        ? "Viện Dinh dưỡng VN"
        : "Kịch bản mẫu BGK";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      {/* Header & Grade */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
              {benchmark.shortNameVi}
            </span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
              {sourceBadge}
            </span>
            {isCurrent && (
              <button
                type="button"
                onClick={clearCurrentProduct}
                aria-label="Đóng kết quả hiện tại"
                title="Đóng kết quả để quét món mới"
                className="ml-auto inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-semibold text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3 w-3" />
                Đóng
              </button>
            )}
          </div>
          <h2 className="mt-1.5 text-base font-extrabold leading-snug text-slate-900">
            {product.extraction.product_name}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Quy cách tính:{" "}
            <span className="font-semibold text-slate-700">
              {metrics.packCount > 1
                ? `${metrics.packCount} × ${metrics.unitNetAmount}${metrics.unitType} (${metrics.totalNetAmount}${metrics.unitType})`
                : `${metrics.totalNetAmount}${metrics.unitType}`}
            </span>
            {" • "}
            <span>
              Nhãn ghi:{" "}
              {nutrition_raw.basis === "per_100g"
                ? "100g"
                : nutrition_raw.basis === "per_100ml"
                  ? "100ml"
                  : nutrition_raw.basis === "per_serving"
                    ? `1 khẩu phần (${nutrition_raw.serving_size_amount ?? "?"}${metrics.unitType})`
                    : "1 gói/hộp"}
            </span>
          </p>
        </div>

        <div className="flex flex-col items-center">
          <div
            className={cn(
              "flex h-14 w-14 flex-col items-center justify-center rounded-2xl border shadow-sm",
              gradeStyle.bg,
              gradeStyle.text,
              gradeStyle.border
            )}
          >
            <span className="text-[9px] font-bold uppercase tracking-wider opacity-90">
              Hạng P/P
            </span>
            <span className="text-2xl font-black leading-none">{metrics.grade}</span>
          </div>
          <span className="mt-1 max-w-[76px] text-center text-[10px] font-semibold leading-tight text-slate-600">
            {gradeStyle.labelVi}
          </span>
        </div>
      </div>

      {/* 3 Hero Metrics */}
      <div className="mt-3.5 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-slate-900 p-2.5 text-white">
          <div className="text-[10px] font-medium text-slate-300">
            Chi phí / 10g Đạm
          </div>
          <div className="mt-1 text-base font-black tracking-tight text-emerald-400">
            {metrics.costPer10gProtein !== null
              ? formatVnd(metrics.costPer10gProtein)
              : metrics.hasPrice
                ? "Quá ít đạm"
                : "Nhập giá"}
          </div>
          <div className="mt-0.5 text-[10px] text-slate-400">
            {metrics.benchmarkDiffPct !== null
              ? metrics.benchmarkDiffPct <= 0
                ? `Rẻ hơn kệ ${Math.abs(metrics.benchmarkDiffPct)}%`
                : `Đắt hơn kệ ${metrics.benchmarkDiffPct}%`
              : `TB kệ ~${formatVnd(benchmark.medianCostPer10g)}`}
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 p-2.5 ring-1 ring-slate-200">
          <div className="text-[10px] font-medium text-slate-500">
            Mật độ Protein
          </div>
          <div className="mt-1 text-base font-black text-slate-900">
            {metrics.proteinDensityPct}%
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className={cn(
                "h-full rounded-full",
                metrics.proteinDensityPct >= 50
                  ? "bg-emerald-500"
                  : metrics.proteinDensityPct >= 25
                    ? "bg-sky-500"
                    : "bg-amber-500"
              )}
              style={{ width: `${metrics.proteinDensityPct}%` }}
            />
          </div>
          <div className="mt-1 text-[10px] text-slate-500">
            {metrics.proteinDensityPct >= 50
              ? "Đạm nạc tốt"
              : metrics.proteinDensityPct >= 25
                ? "Khá cân bằng"
                : "Nhiều Carb/Fat"}
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 p-2.5 ring-1 ring-slate-200">
          <div className="text-[10px] font-medium text-slate-500">
            Tổng Đạm & Giá
          </div>
          <div className="mt-1 text-base font-black text-emerald-700">
            {metrics.totalProteinG}g
          </div>
          <div className="mt-0.5 text-[11px] font-bold text-slate-800">
            {metrics.hasPrice ? formatVnd(metrics.effectivePriceVnd) : "Chưa có giá"}
          </div>
          {metrics.promoType === "buy_x_get_y" && metrics.rawPriceVnd > 0 && (
            <div className="text-[9px] font-semibold text-[#a50064]">
              Đã giảm KM {metrics.buyX ?? 2}+{metrics.getY ?? 1}
            </div>
          )}
        </div>
      </div>

      {/* 1-Tap Missing Info / Pack Size Chips */}
      {(packaging.common_pack_options.length > 0 ||
        metrics.needsPackConfirmation) && (
        <div
          className={cn(
            "mt-3 rounded-xl p-2.5",
            metrics.needsPackConfirmation
              ? "bg-amber-50 ring-1 ring-amber-300"
              : "bg-slate-50 ring-1 ring-slate-200/80"
          )}
        >
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-800">
            <span className="flex items-center gap-1">
              <Info className="h-3.5 w-3.5 text-amber-600" />
              {metrics.needsPackConfirmation
                ? "Nhãn thiếu tổng trọng lượng — Chọn nhanh 1 chạm (0ms):"
                : "Đổi nhanh quy cách gói/lốc (tính lại 0ms):"}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap gap-1.5">
            {packaging.common_pack_options.map((opt) => {
              const selected =
                metrics.unitNetAmount === opt.unit_net_amount &&
                metrics.packCount === opt.pack_count;
              return (
                <button
                  key={`${opt.label}-${opt.unit_net_amount}-${opt.pack_count}`}
                  type="button"
                  onClick={() => handleSelectPackChip(opt)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-[11px] font-semibold transition",
                    selected
                      ? "bg-slate-900 text-white shadow-sm"
                      : "bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-100"
                  )}
                >
                  {opt.label}
                </button>
              );
            })}

            <div className="flex items-center gap-1">
              <input
                type="number"
                inputMode="numeric"
                value={customPackInput}
                onChange={(e) => setCustomPackInput(e.target.value)}
                placeholder={`Khác (${metrics.unitType})`}
                className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] text-slate-800 outline-none focus:border-[#d82d8b]"
              />
              {customPackInput && (
                <button
                  type="button"
                  onClick={handleApplyCustomWeight}
                  className="rounded-lg bg-slate-800 px-2 py-1 text-[11px] font-bold text-white"
                >
                  OK
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Price & Promo Bar */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-2.5 py-2 ring-1 ring-slate-200/80">
        <div className="flex items-center gap-1.5">
          <Tag className="h-3.5 w-3.5 text-[#a50064]" />
          {editingPrice ? (
            <div className="flex items-center gap-1">
              <input
                type="number"
                inputMode="numeric"
                autoFocus
                value={customPriceInput}
                onChange={(e) => setCustomPriceInput(e.target.value)}
                placeholder="VD: 32000"
                className="w-24 rounded-lg border border-[#d82d8b] bg-white px-2 py-1 text-xs font-bold outline-none"
              />
              <button
                type="button"
                onClick={handleSaveCustomPrice}
                className="rounded-lg bg-[#d82d8b] px-2.5 py-1 text-[11px] font-bold text-white"
              >
                Lưu
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setCustomPriceInput(
                  metrics.rawPriceVnd > 0 ? String(metrics.rawPriceVnd) : ""
                );
                setEditingPrice(true);
              }}
              className="text-left text-xs font-bold text-slate-800 underline decoration-dotted underline-offset-2"
            >
              {metrics.rawPriceVnd > 0
                ? `Giá gốc: ${formatVnd(metrics.rawPriceVnd)} (Sửa)`
                : "+ Nhập giá bán tại đây"}
            </button>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleApplyPromo("single_price")}
            className={cn(
              "rounded-lg px-2 py-1 text-[10px] font-bold",
              metrics.promoType !== "buy_x_get_y"
                ? "bg-slate-800 text-white"
                : "bg-white text-slate-600 ring-1 ring-slate-300"
            )}
          >
            Giá thường
          </button>
          <button
            type="button"
            onClick={() => handleApplyPromo("buy_x_get_y", 2, 1)}
            className={cn(
              "rounded-lg px-2 py-1 text-[10px] font-bold",
              metrics.promoType === "buy_x_get_y" && metrics.buyX === 2
                ? "bg-[#d82d8b] text-white"
                : "bg-white text-slate-600 ring-1 ring-slate-300"
            )}
          >
            Mua 2 tặng 1
          </button>
          <button
            type="button"
            onClick={() => handleApplyPromo("buy_x_get_y", 1, 1)}
            className={cn(
              "rounded-lg px-2 py-1 text-[10px] font-bold",
              metrics.promoType === "buy_x_get_y" && metrics.buyX === 1
                ? "bg-[#d82d8b] text-white"
                : "bg-white text-slate-600 ring-1 ring-slate-300"
            )}
          >
            1 tặng 1
          </button>
        </div>
      </div>

      {/* Macro pills */}
      <div className="mt-3 grid grid-cols-5 gap-1.5 text-center text-[10px]">
        <div className="rounded-lg bg-slate-50 py-1.5 ring-1 ring-slate-200/60">
          <div className="text-slate-500">Calories</div>
          <div className="font-extrabold text-slate-900">
            {metrics.totalCalories}
          </div>
        </div>
        <div className="rounded-lg bg-emerald-50 py-1.5 ring-1 ring-emerald-200/80">
          <div className="text-emerald-700">Đạm</div>
          <div className="font-extrabold text-emerald-800">
            {metrics.totalProteinG}g
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 py-1.5 ring-1 ring-slate-200/60">
          <div className="text-slate-500">Tinh bột</div>
          <div className="font-extrabold text-slate-900">
            {metrics.totalCarbsG}g
          </div>
        </div>
        <div
          className={cn(
            "rounded-lg py-1.5 ring-1",
            !metrics.hasSugarData && ai_insights.nutri_trap_warning
              ? "bg-amber-50 ring-amber-200"
              : metrics.hasSugarData && metrics.sugarRatioPct >= 25
                ? "bg-rose-50 ring-rose-200"
                : "bg-slate-50 ring-slate-200/60"
          )}
        >
          <div
            className={
              !metrics.hasSugarData && ai_insights.nutri_trap_warning
                ? "text-amber-700"
                : metrics.hasSugarData && metrics.sugarRatioPct >= 25
                  ? "text-rose-700"
                  : "text-slate-500"
            }
          >
            Đường
          </div>
          <div
            className={cn(
              "font-extrabold",
              !metrics.hasSugarData && ai_insights.nutri_trap_warning
                ? "text-amber-800"
                : metrics.hasSugarData && metrics.sugarRatioPct >= 25
                  ? "text-rose-700"
                  : "text-slate-900"
            )}
          >
            {metrics.hasSugarData ? `${metrics.totalSugarG}g` : "Không ghi"}
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 py-1.5 ring-1 ring-slate-200/60">
          <div className="text-slate-500">Béo</div>
          <div className="font-extrabold text-slate-900">
            {metrics.totalFatG}g
          </div>
        </div>
      </div>

      {/* Nutri-Trap & AI Verdict */}
      <div className="mt-3 space-y-2">
        {ai_insights.nutri_trap_warning && (
          <div className="flex items-start gap-2 rounded-xl bg-rose-50 p-2.5 text-xs text-rose-900 ring-1 ring-rose-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <div className="font-bold text-rose-800">
                Phát hiện bẫy Marketing / Dinh dưỡng
              </div>
              <p className="mt-0.5 leading-relaxed">
                {ai_insights.nutri_trap_warning}
              </p>
            </div>
          </div>
        )}

        {(ai_insights.hidden_bad_fat_signals ?? []).length > 0 && (
          <div className="rounded-xl bg-amber-50/90 p-2.5 text-xs text-amber-950 ring-1 ring-amber-300/80">
            <div className="flex items-center gap-1.5 font-bold text-amber-900">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
              Radar Soi Trans Fat &amp; Chất béo xấu ẩn
            </div>
            <div className="mt-1.5 space-y-1.5">
              {(ai_insights.hidden_bad_fat_signals ?? []).map((sig, idx) => (
                <div
                  key={`${sig.ingredient}-${idx}`}
                  className="rounded-lg bg-white/85 px-2 py-1.5 ring-1 ring-amber-200/80"
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        "rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase",
                        sig.risk_level === "high"
                          ? "bg-rose-600 text-white"
                          : "bg-amber-500 text-white"
                      )}
                    >
                      {sig.risk_level === "high" ? "Cờ đỏ" : "Hạn chế"}
                    </span>
                    <span className="font-bold text-slate-900">
                      {sig.ingredient}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                    {sig.reason_vi}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-1.5 text-[10px] leading-snug text-amber-800">
              Lưu ý: Nhãn &lt;0,5g/khẩu phần nhỏ có thể làm tròn thành 0g và
              nhãn VN (TT 29/2023) chưa bắt buộc tách dòng Trans Fat — hãy kiểm
              tra kỹ bảng thành phần.
            </p>
          </div>
        )}

        <div className="rounded-xl bg-emerald-50/70 p-2.5 text-xs text-slate-800 ring-1 ring-emerald-200/80">
          <div className="flex items-center gap-1.5 font-bold text-emerald-900">
            <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
            Kết luận tại kệ hàng
          </div>
          <p className="mt-1 leading-relaxed">{ai_insights.short_verdict}</p>
          {metrics.gradeReasons.length > 0 && (
            <ul className="mt-1.5 space-y-0.5 text-[11px] text-slate-600">
              {metrics.gradeReasons.map((reason, idx) => (
                <li key={idx}>• {reason}</li>
              ))}
            </ul>
          )}
          {ai_insights.healthy_swap_tip && (
            <p className="mt-1.5 rounded-lg bg-white/80 px-2 py-1.5 text-[11px] font-medium text-emerald-800 ring-1 ring-emerald-200/60">
              💡 Mẹo đổi món: {ai_insights.healthy_swap_tip}
            </p>
          )}
        </div>
      </div>

      {/* Primary CTAs */}
      <div className="mt-3.5 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleAddCompare}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-50 active:scale-[0.99]"
        >
          {justAddedCompare ? (
            <>
              <Check className="h-4 w-4 text-emerald-600" />
              Đã thêm So Kèo
            </>
          ) : (
            <>
              <Scale className="h-4 w-4 text-slate-600" />
              Đưa vào So Kèo
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleAddPocket}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#d82d8b] to-[#a50064] py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95 active:scale-[0.99]"
        >
          {justAddedPocket ? (
            <>
              <Check className="h-4 w-4" />
              Đã bỏ Ví Đi Chợ
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" />
              Chốt bỏ giỏ
            </>
          )}
        </button>
      </div>

      {justAddedCompare && (
        <button
          type="button"
          onClick={() => router.push("/compare")}
          className="mt-2 w-full rounded-xl bg-slate-900 py-2 text-xs font-bold text-white"
        >
          Mở bảng So Kèo ngay →
        </button>
      )}
    </section>
  );
}
