"use client";

import { ArrowLeft, ScanLine } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AnalysisResultCard } from "@/components/analysis-result-card";
import { JudgeDemoShelf } from "@/components/judge-demo-shelf";
import { ScannerWorkspace } from "@/components/scanner-workspace";
import { useMacroMateStore } from "@/store/use-macromate-store";

export default function HomePage() {
  const hydrated = useMacroMateStore((s) => s._hasHydrated);
  const product = useMacroMateStore((s) => s.currentProduct);
  const showJudgeDemo = useMacroMateStore((s) => s.showJudgeDemo);
  const setShowJudgeDemo = useMacroMateStore((s) => s.setShowJudgeDemo);
  const [rescan, setRescan] = useState(false);
  const currentProduct = hydrated ? product : null;
  const currentProductId = currentProduct?.id;
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const sampleShelf = useRef<HTMLDivElement>(null);
  const showingResult = Boolean(currentProductId && !rescan);

  useEffect(() => {
    setRescan(false);
  }, [currentProductId]);

  useEffect(() => {
    if (showingResult) resultHeading.current?.focus();
  }, [showingResult]);

  function openSamples() {
    setShowJudgeDemo(true);
    requestAnimationFrame(() => sampleShelf.current?.focus());
  }

  return (
    <div className="space-y-5">
      {currentProduct && showingResult ? (
        <section data-appear className="mx-auto max-w-3xl space-y-4" aria-labelledby="scan-result">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1
              id="scan-result"
              ref={resultHeading}
              tabIndex={-1}
              className="text-3xl leading-tight font-black tracking-[-0.04em] focus:outline-none sm:text-5xl"
            >
              Kết quả quét
            </h1>
            <button
              type="button"
              onClick={() => setRescan(true)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--action)] px-4 text-sm font-bold text-white transition hover:bg-[#484c3f]"
            >
              <ScanLine aria-hidden="true" className="size-4" />
              Quét sản phẩm khác
            </button>
          </div>
          <AnalysisResultCard product={currentProduct} isCurrent />
        </section>
      ) : (
        <>
          {currentProduct && (
            <button
              type="button"
              onClick={() => setRescan(false)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-bold text-[var(--accent)] hover:bg-[#f7f5ef]"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Xem lại kết quả
            </button>
          )}
          <ScannerWorkspace openSamples={openSamples} />
        </>
      )}

      {hydrated && showJudgeDemo && (
        <div data-appear ref={sampleShelf} tabIndex={-1} className="scroll-mt-4 focus:outline-none">
          <JudgeDemoShelf />
        </div>
      )}
    </div>
  );
}
