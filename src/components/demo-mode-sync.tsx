"use client";

import { Beaker } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { cn } from "@/lib/utils";
import { useMacroMateStore } from "@/store/use-macromate-store";

export function DemoModeSync() {
  const searchParams = useSearchParams();
  const setShowJudgeDemo = useMacroMateStore((s) => s.setShowJudgeDemo);

  useEffect(() => {
    const demoParam = searchParams.get("demo");
    if (demoParam === "1" || demoParam === "true") {
      setShowJudgeDemo(true);
    } else if (demoParam === "0" || demoParam === "false") {
      setShowJudgeDemo(false);
    }
  }, [searchParams, setShowJudgeDemo]);

  return null;
}

export function JudgeSidebarToggle() {
  const hydrated = useMacroMateStore((s) => s._hasHydrated);
  const showJudgeDemo = useMacroMateStore((s) => s.showJudgeDemo);
  const toggleJudgeDemo = useMacroMateStore((s) => s.toggleJudgeDemo);

  const isOn = hydrated ? showJudgeDemo : false;

  return (
    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-950">
      <div className="flex items-center justify-between gap-2">
        <div className="font-extrabold">Gợi ý test nhanh cho BGK:</div>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[10px] font-bold",
            isOn
              ? "bg-pink-100 text-[#a50064]"
              : "bg-white text-slate-500 ring-1 ring-slate-200"
          )}
        >
          {isOn ? "Đang bật" : "Đang ẩn"}
        </span>
      </div>
      <p className="mt-1 leading-relaxed text-emerald-900">
        Bật <strong>Kệ Hàng Mẫu 1-Click</strong> để trải nghiệm đầy đủ{" "}
        <em>Soi nhãn → Bấm Chip 0ms → So Kèo → Chốt Ví MoMo</em> ngay trên máy
        tính mà không cần ảnh thật (hoặc truy cập link kèm{" "}
        <code className="rounded bg-white/80 px-1 py-0.5 text-[10px] font-bold">
          ?demo=1
        </code>
        ).
      </p>
      <button
        type="button"
        onClick={toggleJudgeDemo}
        className={cn(
          "mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition",
          isOn
            ? "bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
            : "bg-slate-900 text-white hover:bg-slate-800"
        )}
      >
        <Beaker className="h-3.5 w-3.5 text-[#d82d8b]" />
        {isOn ? "Ẩn Kệ Hàng Mẫu BGK" : "Bật Kệ Hàng Mẫu BGK (1-Click)"}
      </button>
    </div>
  );
}
