"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useMacroMateStore } from "@/store/use-macromate-store";

export function DemoModeSync() {
  const searchParams = useSearchParams();
  const setShowJudgeDemo = useMacroMateStore((s) => s.setShowJudgeDemo);

  useEffect(() => {
    const demoParam = searchParams.get("demo");
    setShowJudgeDemo(demoParam === "1" || demoParam === "true");
  }, [searchParams, setShowJudgeDemo]);

  return null;
}
