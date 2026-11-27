"use client";

import { Beaker, Flame, GraduationCap, Leaf, Sparkles, Wallet } from "lucide-react";
import Link from "next/link";
import { getEffectiveProductMetrics } from "@/lib/nutrition-math";
import { cn, formatCompactVnd } from "@/lib/utils";
import { useMacroMateStore } from "@/store/use-macromate-store";
import type { PersonaMode } from "@/types/macromate";

const PERSONA_OPTIONS: Array<{
  id: PersonaMode;
  label: string;
  icon: typeof Flame;
}> = [
  { id: "gym", label: "Gym", icon: Flame },
  { id: "student", label: "Sinh viên", icon: GraduationCap },
  { id: "eat_clean", label: "Eat Clean", icon: Leaf },
];

export function MoMoPocketBar() {
  const hydrated = useMacroMateStore((s) => s._hasHydrated);
  const personaMode = useMacroMateStore((s) => s.personaMode);
  const setPersonaMode = useMacroMateStore((s) => s.setPersonaMode);
  const pocketItems = useMacroMateStore((s) => s.pocketItems);
  const weeklyBudgetVnd = useMacroMateStore((s) => s.weeklyBudgetVnd);
  const weeklyProteinGoalG = useMacroMateStore((s) => s.weeklyProteinGoalG);
  const hasConfiguredTargets = useMacroMateStore((s) => s.hasConfiguredTargets);
  const showJudgeDemo = useMacroMateStore((s) => s.showJudgeDemo);
  const toggleJudgeDemo = useMacroMateStore((s) => s.toggleJudgeDemo);

  const isDemoOn = hydrated ? showJudgeDemo : false;
  const showTracker = hydrated ? hasConfiguredTargets : false;

  const activePersona: PersonaMode = hydrated ? personaMode : "gym";
  const items = hydrated ? pocketItems : [];
  const budget = hydrated ? weeklyBudgetVnd : 600_000;
  const proteinGoal = hydrated ? weeklyProteinGoalG : 840;

  let totalSpent = 0;
  let totalProtein = 0;
  let totalSaved = 0;

  for (const item of items) {
    const m = getEffectiveProductMetrics(item.product, activePersona);
    totalSpent += m.effectivePriceVnd * item.quantity;
    totalProtein += m.totalProteinG * item.quantity;
    totalSaved += m.estimatedSavingsVnd * item.quantity;
  }

  const budgetPct = Math.min(100, Math.round((totalSpent / Math.max(1, budget)) * 100));
  const proteinPct = Math.min(
    100,
    Math.round((totalProtein / Math.max(1, proteinGoal)) * 100)
  );

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="px-3.5 pt-2.5 pb-2">
        <div className="flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#d82d8b] to-[#a50064] text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-extrabold tracking-tight text-slate-900">
                  MacroMate
                </span>
                <span className="rounded-full bg-pink-50 px-1.5 py-0.5 text-[10px] font-bold text-[#a50064] ring-1 ring-pink-200">
                  MoMo Mini-App
                </span>
              </div>
              <p className="text-[10px] text-slate-500">
                Trợ lý đi chợ &amp; soi dinh dưỡng
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleJudgeDemo}
              aria-label="Bật/tắt chế độ Demo BGK"
              title={isDemoOn ? "Ẩn Kệ Hàng Mẫu BGK" : "Bật Kệ Hàng Mẫu BGK"}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-xl transition",
                isDemoOn
                  ? "bg-pink-50 text-[#a50064] ring-1 ring-pink-300"
                  : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              )}
            >
              <Beaker className="h-4 w-4" />
            </button>

            {showTracker && (
              <Link
                href="/pocket"
                className="flex items-center gap-1.5 rounded-xl bg-pink-50/90 px-2.5 py-1.5 text-right ring-1 ring-pink-200 transition hover:bg-pink-100"
              >
                <Wallet className="h-3.5 w-3.5 text-[#a50064]" />
                <div className="leading-tight">
                  <div className="text-[10px] font-semibold text-[#a50064]">
                    Ví Đi Chợ
                  </div>
                  <div className="text-xs font-bold text-slate-900">
                    {formatCompactVnd(totalSpent)}/{formatCompactVnd(budget)}
                  </div>
                </div>
              </Link>
            )}
          </div>
        </div>

        {/* Mini progress bars (only shown after user sets up weekly targets) */}
        {showTracker && (
          <div className="mt-2 grid grid-cols-2 gap-2 text-[10px]">
            <div className="rounded-lg bg-slate-50 px-2 py-1 ring-1 ring-slate-200/70">
              <div className="flex items-center justify-between text-slate-600">
                <span>Ngân sách tuần</span>
                <span className="font-bold text-slate-900">{budgetPct}%</span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-300",
                    budgetPct > 95 ? "bg-rose-500" : "bg-[#d82d8b]"
                  )}
                  style={{ width: `${budgetPct}%` }}
                />
              </div>
            </div>

            <div className="rounded-lg bg-slate-50 px-2 py-1 ring-1 ring-slate-200/70">
              <div className="flex items-center justify-between text-slate-600">
                <span>
                  Đạm tuần ({Math.round(totalProtein)}/{proteinGoal}g)
                </span>
                <span className="font-bold text-emerald-700">{proteinPct}%</span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${proteinPct}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Persona 1-tap switcher */}
        <div className="mt-2 flex items-center justify-between gap-1.5">
          <div className="grid flex-1 grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
            {PERSONA_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const isActive = activePersona === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPersonaMode(opt.id)}
                  className={cn(
                    "flex items-center justify-center gap-1 rounded-lg py-1 text-[11px] font-semibold transition",
                    isActive
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-3 w-3",
                      isActive ? "text-[#d82d8b]" : "text-slate-400"
                    )}
                  />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {showTracker && totalSaved > 0 && (
            <div className="rounded-xl bg-emerald-50 px-2 py-1.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
              Lời {formatCompactVnd(totalSaved)}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
