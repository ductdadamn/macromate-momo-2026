"use client";

import { Beaker, Flame, GraduationCap, Leaf, Wallet } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  const pathname = usePathname();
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
  const showTracker = hydrated && hasConfiguredTargets && pathname !== "/pocket";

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
    <div>
      <div className="mx-auto grid max-w-[76rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2.5 px-3.5 pt-2 sm:px-6 sm:pt-3 lg:px-8">
        <div className="col-start-2 row-start-1 flex min-w-0 items-center gap-2">
          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleJudgeDemo}
              aria-label="Bật/tắt chế độ Demo BGK"
              aria-pressed={isDemoOn}
              title={isDemoOn ? "Ẩn Kệ Hàng Mẫu BGK" : "Bật Kệ Hàng Mẫu BGK"}
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-xl transition",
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
                aria-label="Ví Đi Chợ"
                className="flex min-h-10 items-center gap-1.5 rounded-xl bg-pink-50/90 px-2 py-1 text-right ring-1 ring-pink-200 transition hover:bg-pink-100"
              >
                <Wallet className="h-4 w-4 text-[#a50064]" />
                <div className="hidden leading-tight md:block">
                  <div className="text-[11px] font-semibold text-[#a50064]">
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
          <div className="col-span-2 row-start-2 mt-2 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl bg-slate-50 px-2.5 py-1.5 ring-1 ring-slate-200/70">
              <div className="flex items-center justify-between text-slate-600">
                <span>Ngân sách</span>
                <span className="font-bold text-slate-900">{budgetPct}%</span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-300",
                    budgetPct > 95 ? "bg-rose-500" : "bg-[#d82d8b]"
                  )}
                  style={{ width: `${budgetPct}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 px-2.5 py-1.5 ring-1 ring-slate-200/70">
              <div className="flex items-center justify-between text-slate-600">
                <span>
                  Đạm ({Math.round(totalProtein)}/{proteinGoal}g)
                </span>
                <span className="font-bold text-emerald-700">{proteinPct}%</span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${proteinPct}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Persona 1-tap switcher */}
        <div className="col-start-1 row-start-1 flex min-w-0 items-center gap-2">
          <div role="group" aria-label="Mục tiêu dinh dưỡng" className="grid min-w-0 flex-1 grid-cols-3 gap-1 rounded-full bg-[#f5f4ef] p-1 sm:max-w-[27rem]">
            {PERSONA_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const isActive = activePersona === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPersonaMode(opt.id)}
                  aria-pressed={isActive}
                  className={cn(
                    "flex min-h-9 items-center justify-center gap-1 rounded-full px-0.5 py-1 text-[11px] font-bold transition sm:gap-1.5 sm:px-1 sm:text-[13px]",
                    isActive
                      ? "bg-white text-[var(--accent)]"
                      : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-3.5 w-3.5",
                      isActive ? "text-[var(--accent)]" : "text-slate-500"
                    )}
                  />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {showTracker && totalSaved > 0 && (
            <div className="hidden rounded-xl bg-emerald-50 px-2.5 py-2 text-xs sm:block font-bold text-emerald-700 ring-1 ring-emerald-200">
              Lời {formatCompactVnd(totalSaved)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
