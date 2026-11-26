"use client";

import { AnalysisResultCard } from "@/components/analysis-result-card";
import { JudgeDemoShelf } from "@/components/judge-demo-shelf";
import { ScannerWorkspace } from "@/components/scanner-workspace";
import { useMacroMateStore } from "@/store/use-macromate-store";

export default function HomePage() {
  const hydrated = useMacroMateStore((s) => s._hasHydrated);
  const currentProduct = useMacroMateStore((s) => s.currentProduct);

  return (
    <div className="space-y-4">
      <ScannerWorkspace />

      {hydrated && currentProduct && (
        <AnalysisResultCard product={currentProduct} isCurrent />
      )}

      <JudgeDemoShelf />
    </div>
  );
}
