"use client";

import { Beaker } from "lucide-react";
import { AnalysisResultCard } from "@/components/analysis-result-card";
import { JudgeDemoShelf } from "@/components/judge-demo-shelf";
import { ScannerWorkspace } from "@/components/scanner-workspace";
import { useMacroMateStore } from "@/store/use-macromate-store";

export default function HomePage() {
  const hydrated = useMacroMateStore((s) => s._hasHydrated);
  const currentProduct = useMacroMateStore((s) => s.currentProduct);
  const showJudgeDemo = useMacroMateStore((s) => s.showJudgeDemo);
  const setShowJudgeDemo = useMacroMateStore((s) => s.setShowJudgeDemo);

  return (
    <div className="space-y-4">
      <ScannerWorkspace />

      {hydrated && currentProduct && (
        <AnalysisResultCard product={currentProduct} isCurrent />
      )}

      {hydrated && showJudgeDemo ? (
        <JudgeDemoShelf />
      ) : (
        hydrated && (
          <div className="pt-1 text-center">
            <button
              type="button"
              onClick={() => setShowJudgeDemo(true)}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-slate-400 transition hover:bg-slate-200/60 hover:text-slate-600"
            >
              <Beaker className="h-3 w-3" />
              Dành cho BGK: Bật Kệ Hàng Mẫu 1-Click
            </button>
          </div>
        )
      )}
    </div>
  );
}
