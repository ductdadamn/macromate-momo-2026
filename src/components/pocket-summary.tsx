"use client";

import {
  CheckCircle2,
  History,
  Minus,
  Plus,
  Settings2,
  Sparkles,
  Trash2,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getEffectiveProductMetrics } from "@/lib/nutrition-math";
import { cn, formatVnd, getGradeStyle } from "@/lib/utils";
import { useMacroMateStore } from "@/store/use-macromate-store";

export function PocketSummary() {
  const router = useRouter();
  const hydrated = useMacroMateStore((s) => s._hasHydrated);
  const personaMode = useMacroMateStore((s) => s.personaMode);
  const weeklyBudgetVnd = useMacroMateStore((s) => s.weeklyBudgetVnd);
  const weeklyProteinGoalG = useMacroMateStore((s) => s.weeklyProteinGoalG);
  const hasConfiguredTargets = useMacroMateStore((s) => s.hasConfiguredTargets);
  const showJudgeDemo = useMacroMateStore((s) => s.showJudgeDemo);
  const pocketItems = useMacroMateStore((s) => s.pocketItems);
  const scanHistory = useMacroMateStore((s) => s.scanHistory);

  const demoSuffix = hydrated && showJudgeDemo ? "?demo=1" : "";

  const setWeeklyTargets = useMacroMateStore((s) => s.setWeeklyTargets);
  const setHasConfiguredTargets = useMacroMateStore(
    (s) => s.setHasConfiguredTargets
  );
  const updatePocketQty = useMacroMateStore((s) => s.updatePocketQty);
  const removeFromPocket = useMacroMateStore((s) => s.removeFromPocket);
  const clearPocket = useMacroMateStore((s) => s.clearPocket);
  const setCurrentProduct = useMacroMateStore((s) => s.setCurrentProduct);

  const [editingTargets, setEditingTargets] = useState(false);
  const [budgetInput, setBudgetInput] = useState("");
  const [proteinInput, setProteinInput] = useState("");
  const [showMoMoMock, setShowMoMoMock] = useState(false);

  const activePersona = hydrated ? personaMode : "gym";
  const items = hydrated ? pocketItems : [];
  const history = hydrated ? scanHistory : [];
  const budget = hydrated ? weeklyBudgetVnd : 600_000;
  const proteinGoal = hydrated ? weeklyProteinGoalG : 840;
  const isTargetsReady = hydrated ? hasConfiguredTargets : false;

  let totalSpent = 0;
  let totalProtein = 0;
  let totalSaved = 0;
  let totalCalories = 0;

  for (const item of items) {
    const m = getEffectiveProductMetrics(item.product, activePersona);
    totalSpent += m.effectivePriceVnd * item.quantity;
    totalProtein += m.totalProteinG * item.quantity;
    totalSaved += m.estimatedSavingsVnd * item.quantity;
    totalCalories += m.totalCalories * item.quantity;
  }

  const avgCostPer10g =
    totalProtein >= 1 ? Math.round((totalSpent / totalProtein) * 10) : null;

  const handleSaveTargets = () => {
    const b = Number(budgetInput.replace(/\D/g, "")) || budget;
    const p = Number(proteinInput.replace(/\D/g, "")) || proteinGoal;
    setWeeklyTargets(b, p);
    setEditingTargets(false);
  };

  return (
    <div className="space-y-4">
      {/* MoMo Pocket Summary Card or Setup Onboarding */}
      {!isTargetsReady ? (
        <section className="rounded-2xl border border-pink-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-50 text-[#a50064] ring-1 ring-pink-200">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold text-slate-900">
                Thiết lập Ví Đi Chợ Tuần (Tùy chọn)
              </h1>
              <p className="text-[11px] text-slate-500">
                Đặt hạn mức chi tiêu &amp; mục tiêu Đạm tuần để hiện thanh theo
                dõi trên màn hình chính.
              </p>
            </div>
          </div>

          <div className="mt-3">
            <div className="text-[11px] font-bold text-slate-700">
              Chọn nhanh theo nhu cầu:
            </div>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {[
                { label: "Gym", b: 700_000, p: 840 },
                { label: "Sinh viên", b: 400_000, p: 500 },
                { label: "Eat Clean", b: 600_000, p: 600 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setWeeklyTargets(preset.b, preset.p)}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-left transition hover:border-pink-300 hover:bg-pink-50/60"
                >
                  <div className="text-xs font-extrabold text-slate-900">
                    {preset.label}
                  </div>
                  <div className="mt-0.5 text-[10px] text-slate-500">
                    {formatVnd(preset.b)} • {preset.p}g
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div>
              <label className="block text-[10px] font-semibold text-slate-600">
                Ngân sách tuần (VNĐ)
              </label>
              <input
                type="number"
                value={budgetInput || String(budget)}
                onChange={(e) => setBudgetInput(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 font-bold text-slate-900 outline-none focus:border-[#d82d8b]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-600">
                Mục tiêu Đạm (g)
              </label>
              <input
                type="number"
                value={proteinInput || String(proteinGoal)}
                onChange={(e) => setProteinInput(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 font-bold text-slate-900 outline-none focus:border-[#d82d8b]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveTargets}
            className="mt-3 w-full rounded-xl bg-gradient-to-r from-[#d82d8b] to-[#a50064] py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:opacity-95"
          >
            Bắt đầu theo dõi tuần này
          </button>
        </section>
      ) : (
        <section className="rounded-2xl bg-gradient-to-br from-[#a50064] via-[#c21878] to-[#d82d8b] p-4 text-white shadow-md">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              <div>
                <h1 className="text-sm font-extrabold">
                  Ví Đi Chợ Tuần (MoMo Pocket)
                </h1>
                <p className="text-[11px] text-pink-100">
                  Kiểm soát ngân sách &amp; lượng đạm tích lũy trong tuần
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setBudgetInput(String(budget));
                setProteinInput(String(proteinGoal));
                setEditingTargets((v) => !v);
              }}
              className="rounded-lg bg-white/15 p-2 text-white hover:bg-white/25"
              aria-label="Chỉnh mục tiêu tuần"
            >
              <Settings2 className="h-4 w-4" />
            </button>
          </div>

          {editingTargets && (
            <div className="mt-3 rounded-xl bg-white/15 p-3 backdrop-blur-sm">
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-[10px] text-pink-100">
                    Ngân sách tuần (VNĐ)
                  </label>
                  <input
                    type="number"
                    value={budgetInput}
                    onChange={(e) => setBudgetInput(e.target.value)}
                    className="mt-1 w-full rounded-lg bg-white px-2.5 py-1.5 font-bold text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-pink-100">
                    Mục tiêu Đạm (g)
                  </label>
                  <input
                    type="number"
                    value={proteinInput}
                    onChange={(e) => setProteinInput(e.target.value)}
                    className="mt-1 w-full rounded-lg bg-white px-2.5 py-1.5 font-bold text-slate-900 outline-none"
                  />
                </div>
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={handleSaveTargets}
                  className="flex-1 rounded-lg bg-slate-900 py-1.5 text-xs font-bold text-white"
                >
                  Lưu mục tiêu
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHasConfiguredTargets(false);
                    setEditingTargets(false);
                  }}
                  className="rounded-lg bg-white/20 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-white/30"
                >
                  Ẩn thanh trên
                </button>
              </div>
            </div>
          )}

          <div className="mt-3.5 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-white/15 p-2">
              <div className="text-[10px] text-pink-100">Đã chọn</div>
              <div className="mt-0.5 text-sm font-black">
                {formatVnd(totalSpent)}
              </div>
              <div className="text-[9px] text-pink-100">
                / {formatVnd(budget)}
              </div>
            </div>
            <div className="rounded-xl bg-white/15 p-2">
              <div className="text-[10px] text-pink-100">Tổng Đạm</div>
              <div className="mt-0.5 text-sm font-black">
                {Math.round(totalProtein)}g
              </div>
              <div className="text-[9px] text-pink-100">/ {proteinGoal}g</div>
            </div>
            <div className="rounded-xl bg-emerald-400/25 p-2 ring-1 ring-emerald-200/40">
              <div className="text-[10px] text-emerald-100">Tiết kiệm</div>
              <div className="mt-0.5 text-sm font-black text-emerald-200">
                {formatVnd(totalSaved)}
              </div>
              <div className="text-[9px] text-emerald-100">so với TB kệ</div>
            </div>
          </div>

          {avgCostPer10g !== null && (
            <div className="mt-2.5 flex items-center justify-between rounded-xl bg-black/20 px-3 py-2 text-[11px]">
              <span>Hiệu quả trung bình cả giỏ:</span>
              <span className="font-extrabold text-emerald-300">
                {formatVnd(avgCostPer10g)} / 10g Protein ({totalCalories} kcal)
              </span>
            </div>
          )}
        </section>
      )}

      {/* Basket Items */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-extrabold text-slate-900">
            Giỏ hàng đã chốt ({items.length} món)
          </h2>
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearPocket}
              className="text-xs font-semibold text-slate-500 hover:text-rose-600"
            >
              Làm trống giỏ
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-[13px] leading-relaxed text-slate-500">
              Giỏ đi chợ đang trống. Hãy quét sản phẩm hoặc so kèo rồi bấm{" "}
              <strong>&ldquo;Chốt bỏ giỏ&rdquo;</strong>.
            </p>
            <Link
              href={`/${demoSuffix}`}
              className="mt-3.5 inline-flex min-h-[44px] items-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white"
            >
              Đi tới Quét Kệ
            </Link>
          </div>
        ) : (
          <div className="mt-3 space-y-2.5">
            {items.map((item) => {
              const m = getEffectiveProductMetrics(item.product, activePersona);
              const gs = getGradeStyle(m.grade);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-black",
                          gs.bg,
                          gs.text
                        )}
                      >
                        {m.grade}
                      </span>
                      <div className="truncate text-[13.5px] font-bold text-slate-900">
                        {item.product.extraction.product_name}
                      </div>
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {formatVnd(m.effectivePriceVnd * item.quantity)} •{" "}
                      <span className="font-bold text-emerald-700">
                        {Math.round(m.totalProteinG * item.quantity)}g Đạm
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updatePocketQty(item.id, -1)}
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-sm font-extrabold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updatePocketQty(item.id, 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromPocket(item.id)}
                      className="ml-0.5 flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => setShowMoMoMock(true)}
              className="mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d82d8b] to-[#a50064] py-3 text-sm font-extrabold text-white shadow-sm"
            >
              <Sparkles className="h-4 w-4" />
              Lưu Chi Tiêu &amp; Thanh Toán MoMo
            </button>
          </div>
        )}
      </section>

      {/* MoMo Payment & Expense Summary Concept Modal */}
      {showMoMoMock && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
            <div className="flex items-center gap-2 text-[#a50064]">
              <CheckCircle2 className="h-6 w-6" />
              <h3 className="text-base font-extrabold">
                Tóm tắt Chi tiêu Siêu thị MoMo
              </h3>
            </div>
            <p className="mt-1 text-[13px] text-slate-500">
              Mô phỏng tích hợp Mini-App vào Quản lý Chi tiêu &amp; Thanh toán tại
              quầy thu ngân MoMo.
            </p>

            <div className="mt-3.5 space-y-2.5 rounded-2xl bg-pink-50/70 p-3.5 text-[13px] ring-1 ring-pink-200">
              <div className="flex justify-between">
                <span className="text-slate-600">Tổng hóa đơn dự kiến:</span>
                <span className="font-black text-slate-900">
                  {formatVnd(totalSpent)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Tổng Protein thu về:</span>
                <span className="font-extrabold text-emerald-700">
                  {Math.round(totalProtein)}g Đạm
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Tiết kiệm thông minh:</span>
                <span className="font-extrabold text-[#a50064]">
                  +{formatVnd(totalSaved)}
                </span>
              </div>
              <div className="border-t border-pink-200 pt-2 text-xs text-slate-600">
                Ghi nhận tự động vào mục <strong>Ăn uống lành mạnh</strong> trên
                Ví MoMo.
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowMoMoMock(false)}
              className="mt-4 min-h-[46px] w-full rounded-xl bg-slate-900 py-2.5 text-sm font-bold text-white"
            >
              Đóng mô phỏng
            </button>
          </div>
        </div>
      )}

      {/* Recent Scan History */}
      {history.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-1.5 text-[15px] font-extrabold text-slate-900">
            <History className="h-4 w-4 text-slate-500" />
            Lịch sử quét gần đây
          </div>
          <div className="mt-3 space-y-2">
            {history.slice(0, 6).map((item) => {
              const m = getEffectiveProductMetrics(item, activePersona);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setCurrentProduct(item, false);
                    router.push(`/${demoSuffix}`);
                  }}
                  className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-left text-[13px] hover:bg-slate-100"
                >
                  <span className="truncate font-semibold text-slate-800">
                    {item.extraction.product_name}
                  </span>
                  <span className="shrink-0 font-bold text-emerald-700">
                    Hạng {m.grade}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
