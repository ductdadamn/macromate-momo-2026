"use client";

import {
  Award,
  Check,
  Crown,
  Plus,
  Scale,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CATEGORY_BENCHMARKS } from "@/data/category-benchmarks";
import { JUDGE_DEMO_SCENARIOS } from "@/data/judge-demo-items";
import { compareProducts } from "@/lib/compare-engine";
import { cn, formatVnd, getGradeStyle, PERSONA_META } from "@/lib/utils";
import { useMacroMateStore } from "@/store/use-macromate-store";

export function CompareBoard() {
  const hydrated = useMacroMateStore((s) => s._hasHydrated);
  const personaMode = useMacroMateStore((s) => s.personaMode);
  const compareItems = useMacroMateStore((s) => s.compareItems);
  const scanHistory = useMacroMateStore((s) => s.scanHistory);
  const removeFromCompare = useMacroMateStore((s) => s.removeFromCompare);
  const addToCompare = useMacroMateStore((s) => s.addToCompare);
  const clearCompare = useMacroMateStore((s) => s.clearCompare);
  const loadCompareSet = useMacroMateStore((s) => s.loadCompareSet);
  const addToPocket = useMacroMateStore((s) => s.addToPocket);
  const showJudgeDemo = useMacroMateStore((s) => s.showJudgeDemo);
  const setShowJudgeDemo = useMacroMateStore((s) => s.setShowJudgeDemo);

  const [addedId, setAddedId] = useState<string | null>(null);

  const activePersona = hydrated ? personaMode : "gym";
  const isDemoOn = hydrated ? showJudgeDemo : false;
  const items = hydrated ? compareItems : [];
  const history = hydrated ? scanHistory : [];

  const result = useMemo(
    () => compareProducts(items, activePersona),
    [items, activePersona]
  );

  const maxCost10g = useMemo(() => {
    const valid = result.items
      .map((i) => i.metrics.costPer10gProtein ?? 0)
      .filter((v) => v > 0);
    return valid.length > 0 ? Math.max(...valid) : 1;
  }, [result.items]);

  const demoBattles = JUDGE_DEMO_SCENARIOS.filter((s) => s.mode === "compare");

  const handlePocketWinner = (productId: string) => {
    const found = items.find((i) => i.id === productId);
    if (!found) return;
    addToPocket(found);
    setAddedId(productId);
    setTimeout(() => setAddedId(null), 1800);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="flex items-center gap-1.5 text-lg font-extrabold text-slate-900">
            <Scale className="h-5 w-5 text-[#d82d8b]" />
            So Kèo Đối Đầu
          </h1>
          <p className="text-xs text-slate-500">
            Chế độ:{" "}
            <strong className="text-slate-800">
              {PERSONA_META[activePersona].labelVi}
            </strong>
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCompare}
            className="flex min-h-[38px] items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-500 ring-1 ring-slate-200 hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Xóa hết
          </button>
        )}
      </div>

      {/* Quick 1-click Demo Battles bar (visible only when Demo Mode is enabled) */}
      {isDemoOn && (
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="text-xs font-bold text-slate-700">
            Nạp nhanh kèo mẫu siêu thị VN:
          </div>
          <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-0.5">
            {demoBattles.map((battle) => (
              <button
                key={battle.id}
                type="button"
                onClick={() =>
                  loadCompareSet(battle.items.map((x) => x.product))
                }
                className="shrink-0 rounded-xl bg-pink-50 px-3 py-2 text-xs font-bold text-[#a50064] ring-1 ring-pink-200 transition hover:bg-pink-100"
              >
                ⚡ {battle.titleVi}
              </button>
            ))}
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
          <Scale className="mx-auto h-9 w-9 text-slate-300" />
          <h2 className="mt-2.5 text-base font-bold text-slate-800">
            Chưa có món nào trên bàn cân
          </h2>
          <p className="mt-1 text-[13px] text-slate-500">
            {isDemoOn
              ? "Chọn một kèo mẫu ở trên, hoặc quay lại màn hình Quét Kệ để chụp/chọn 2–3 món đưa vào so kèo."
              : "Quay lại màn hình Quét Kệ hoặc tab Chợ Tươi Sống để chọn 2–3 món đưa vào so kèo."}
          </p>
          <div className="mt-4 flex flex-col items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white"
            >
              Quay lại Quét Kệ
            </Link>
            {!isDemoOn && hydrated && (
              <button
                type="button"
                onClick={() => setShowJudgeDemo(true)}
                className="text-xs font-medium text-slate-400 underline decoration-dotted underline-offset-2 hover:text-slate-600"
              >
                Hoặc bật chế độ Kệ Hàng Mẫu BGK
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Winner Verdict Banner */}
          {items.length >= 2 && (
            <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 p-4 text-white shadow-md">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <Crown className="h-4 w-4" />
                Chốt Kèo Tối Ưu
              </div>
              <h2 className="mt-1.5 text-base font-extrabold leading-snug">
                {result.headlineVi}
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-300">
                {result.detailVi}
              </p>

              {result.overallWinnerId && (
                <button
                  type="button"
                  onClick={() => handlePocketWinner(result.overallWinnerId!)}
                  className="mt-3.5 flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-emerald-400"
                >
                  {addedId === result.overallWinnerId ? (
                    <>
                      <Check className="h-4 w-4" />
                      Đã chốt món thắng vào Ví Đi Chợ!
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      Chốt món thắng bỏ Ví Đi Chợ
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {/* Side-by-side comparison cards */}
          <div className="space-y-3">
            {result.items.map(({ product, metrics, badges }) => {
              const gradeStyle = getGradeStyle(metrics.grade);
              const isWinner = badges.includes("overall_winner");
              const isEconKing = badges.includes("economic_king");
              const isCleanKing = badges.includes("clean_protein_king");
              const costBarWidth =
                metrics.costPer10gProtein !== null
                  ? Math.max(
                      12,
                      Math.round((metrics.costPer10gProtein / maxCost10g) * 100)
                    )
                  : 100;

              return (
                <div
                  key={product.id}
                  className={cn(
                    "relative rounded-2xl border bg-white p-4 shadow-sm transition",
                    isWinner
                      ? "border-emerald-500 ring-2 ring-emerald-500/20"
                      : "border-slate-200"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => removeFromCompare(product.id)}
                    aria-label="Bỏ khỏi so kèo"
                    className="absolute top-3.5 right-3.5 rounded-full bg-slate-100 p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  {/* Badges */}
                  {badges.length > 0 && (
                    <div className="mb-2 flex flex-wrap gap-1.5 pr-7">
                      {isWinner && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                          <Crown className="h-3 w-3" />
                          Khuyên mua
                        </span>
                      )}
                      {isEconKing && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                          <Award className="h-3 w-3 text-amber-600" />
                          Vua Kinh Tế
                        </span>
                      )}
                      {isCleanKing && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-bold text-sky-900">
                          <Sparkles className="h-3 w-3 text-sky-600" />
                          Vua Đạm Sạch
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex items-start justify-between gap-2 pr-7">
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500">
                        {CATEGORY_BENCHMARKS[product.extraction.category_id].shortNameVi}
                      </div>
                      <h3 className="text-[15px] font-extrabold text-slate-900">
                        {product.extraction.product_name}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {metrics.totalNetAmount}
                        {metrics.unitType} •{" "}
                        {metrics.hasPrice
                          ? formatVnd(metrics.effectivePriceVnd)
                          : "Chưa có giá"}
                      </p>
                    </div>

                    <div
                      className={cn(
                        "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-lg font-black",
                        gradeStyle.bg,
                        gradeStyle.text
                      )}
                    >
                      {metrics.grade}
                    </div>
                  </div>

                  {/* Visual Bars */}
                  <div className="mt-3.5 space-y-2.5">
                    <div>
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="text-slate-600">Chi phí / 10g Protein</span>
                        <span className="font-extrabold text-slate-900">
                          {metrics.costPer10gProtein !== null
                            ? formatVnd(metrics.costPer10gProtein)
                            : "Quá ít đạm"}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={cn(
                            "h-full rounded-full",
                            isEconKing ? "bg-emerald-500" : "bg-slate-400"
                          )}
                          style={{ width: `${costBarWidth}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-1 text-center text-xs">
                      <div className="rounded-xl bg-slate-50 p-2">
                        <div className="text-[11px] text-slate-500">Mật độ Đạm</div>
                        <div className="mt-0.5 text-sm font-extrabold text-slate-900">
                          {metrics.proteinDensityPct}%
                        </div>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-2">
                        <div className="text-[11px] text-slate-500">Tổng Đạm</div>
                        <div className="mt-0.5 text-sm font-extrabold text-emerald-700">
                          {metrics.totalProteinG}g
                        </div>
                      </div>
                      <div
                        className={cn(
                          "rounded-xl p-2",
                          metrics.hasSugarData && metrics.sugarRatioPct >= 25
                            ? "bg-rose-50 text-rose-700"
                            : "bg-slate-50 text-slate-900"
                        )}
                      >
                        <div className="text-[11px] opacity-80">Đường</div>
                        <div className="mt-0.5 text-sm font-extrabold">
                          {metrics.hasSugarData
                            ? `${metrics.totalSugarG}g (${metrics.sugarRatioPct}%)`
                            : "Không ghi"}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Quick add from scan history */}
      {history.length > 0 && items.length < 3 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-[13px] font-extrabold text-slate-800">
            Thêm nhanh từ lịch sử vừa quét
          </div>
          <div className="mt-2.5 space-y-2">
            {history
              .filter((h) => !items.some((c) => c.id === h.id))
              .slice(0, 4)
              .map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => addToCompare(h)}
                  className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-[13px] transition hover:bg-pink-50"
                >
                  <span className="truncate font-semibold text-slate-800">
                    {h.extraction.product_name}
                  </span>
                  <span className="flex shrink-0 items-center gap-1 font-bold text-[#a50064]">
                    <Plus className="h-4 w-4" />
                    Thêm
                  </span>
                </button>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
