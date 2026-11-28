"use client";

import { Beaker, Camera, ChevronDown, ChevronUp } from "lucide-react";
import { useEffect, useState } from "react";
import { AnalysisResultCard } from "@/components/analysis-result-card";
import { JudgeDemoShelf } from "@/components/judge-demo-shelf";
import { ScannerWorkspace } from "@/components/scanner-workspace";
import { useMacroMateStore } from "@/store/use-macromate-store";

export default function HomePage() {
  const hydrated = useMacroMateStore((s) => s._hasHydrated);
  const currentProduct = useMacroMateStore((s) => s.currentProduct);
  const showJudgeDemo = useMacroMateStore((s) => s.showJudgeDemo);
  const setShowJudgeDemo = useMacroMateStore((s) => s.setShowJudgeDemo);

  const [scannerOpen, setScannerOpen] = useState(true);

  useEffect(() => {
    if (currentProduct) {
      setScannerOpen(false);
    } else {
      setScannerOpen(true);
    }
  }, [currentProduct?.id]);

  return (
    <div className="space-y-4">
      {hydrated && currentProduct && !scannerOpen ? (
        <button
          type="button"
          onClick={() => setScannerOpen(true)}
          className="flex min-h-[48px] w-full items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left shadow-sm transition hover:bg-slate-50"
        >
          <span className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <Camera className="h-4 w-4 text-[#d82d8b]" />
            Quét sản phẩm khác / Mở Chợ Tươi
          </span>
          <ChevronDown className="h-4 w-4 text-slate-400" />
        </button>
      ) : (
        <div className="space-y-2">
          {hydrated && currentProduct && (
            <button
              type="button"
              onClick={() => setScannerOpen(false)}
              className="flex w-full items-center justify-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              <ChevronUp className="h-4 w-4" />
              Thu gọn khung quét để xem kết quả rõ hơn
            </button>
          )}
          <ScannerWorkspace />
        </div>
      )}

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
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-slate-200/60 hover:text-slate-600"
            >
              <Beaker className="h-3.5 w-3.5" />
              Dành cho BGK: Bật Kệ Hàng Mẫu 1-Click
            </button>
          </div>
        )
      )}
    </div>
  );
}
