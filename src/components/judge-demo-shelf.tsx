"use client";

import { ArrowRight, Beaker, EyeOff, Scale, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { JUDGE_DEMO_SCENARIOS } from "@/data/judge-demo-items";
import { cn } from "@/lib/utils";
import { useMacroMateStore } from "@/store/use-macromate-store";
import type { JudgeDemoScenario } from "@/types/macromate";

export function JudgeDemoShelf() {
  const router = useRouter();
  const setCurrentProduct = useMacroMateStore((s) => s.setCurrentProduct);
  const loadCompareSet = useMacroMateStore((s) => s.loadCompareSet);
  const setShowJudgeDemo = useMacroMateStore((s) => s.setShowJudgeDemo);

  const handleRunScenario = (scenario: JudgeDemoScenario) => {
    const products = scenario.items.map((item) => item.product);
    if (scenario.mode === "compare" && products.length >= 2) {
      setCurrentProduct(products[0], true);
      loadCompareSet(products);
      router.push("/compare");
      return;
    }
    setCurrentProduct(products[0], true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5">
            <Beaker className="h-4 w-4 text-[#d82d8b]" />
            <h2 className="text-sm font-extrabold text-slate-900">
              Kệ Hàng Mẫu 1-Click (Dành cho BGK)
            </h2>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Test ngay tại bàn làm việc không cần đứng ở siêu thị. Nhấn 1 chạm để
            chạy trọn vẹn luồng phân tích & so kèo!
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowJudgeDemo(false)}
          className="flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-500 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-slate-800"
        >
          <EyeOff className="h-3 w-3" />
          Ẩn
        </button>
      </div>

      <div className="mt-3 space-y-2.5">
        {JUDGE_DEMO_SCENARIOS.map((scenario) => (
          <div
            key={scenario.id}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 transition hover:border-pink-200 hover:bg-pink-50/30"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-bold",
                      scenario.mode === "compare"
                        ? "bg-pink-100 text-[#a50064]"
                        : "bg-amber-100 text-amber-800"
                    )}
                  >
                    {scenario.badgeVi}
                  </span>
                  <h3 className="text-xs font-extrabold text-slate-900">
                    {scenario.titleVi}
                  </h3>
                </div>
                <p className="mt-1 text-[11px] font-medium text-slate-700">
                  {scenario.subtitleVi}
                </p>
              </div>
            </div>

            {/* Mini shelf-tag visual previews */}
            <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {scenario.items.map(({ product, preview }) => (
                <div
                  key={product.id}
                  className="rounded-lg border border-dashed border-slate-300 bg-white p-2 text-[10px]"
                >
                  <div className="flex items-center justify-between gap-1 border-b border-slate-100 pb-1">
                    <span className="truncate font-bold text-slate-800">
                      {preview.shelfTagTitle}
                    </span>
                    <span className="shrink-0 rounded bg-amber-300/80 px-1.5 py-0.5 font-black text-slate-900">
                      {preview.shelfTagPrice}
                    </span>
                  </div>
                  {preview.shelfTagPromo && (
                    <div className="mt-1 font-bold text-[#a50064]">
                      {preview.shelfTagPromo}
                    </div>
                  )}
                  <ul className="mt-1 space-y-0.5 text-slate-500">
                    {preview.nutritionLines.slice(0, 3).map((line, i) => (
                      <li key={i} className="truncate">
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <p className="mt-2 text-[11px] leading-relaxed text-slate-600">
              {scenario.storyVi}
            </p>

            <div className="mt-2.5 flex items-center justify-end gap-2">
              {scenario.mode === "compare" && (
                <button
                  type="button"
                  onClick={() => {
                    setCurrentProduct(scenario.items[0].product, true);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-white"
                >
                  Soi món 1
                </button>
              )}
              <button
                type="button"
                onClick={() => handleRunScenario(scenario)}
                className="flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-slate-800"
              >
                {scenario.mode === "compare" ? (
                  <>
                    <Scale className="h-3.5 w-3.5 text-pink-400" />
                    So kèo ngay
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                    Quét thử ngay
                  </>
                )}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
