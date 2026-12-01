"use client";

import {
  ChevronRight,
  History,
  Minus,
  Plus,
  ReceiptText,
  ScanLine,
  Settings2,
  ShoppingBag,
  Target,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { getEffectiveProductMetrics } from "@/lib/nutrition-math";
import { cn, formatVnd, getGradeStyle } from "@/lib/utils";
import { useMacroMateStore } from "@/store/use-macromate-store";

const WEEKLY_PRESETS = [
  { label: "Gym", budget: 700_000, protein: 840 },
  { label: "Sinh viên", budget: 400_000, protein: 500 },
  { label: "Eat Clean", budget: 600_000, protein: 600 },
];

export function PocketSummary() {
  const router = useRouter();
  const hydrated = useMacroMateStore((s) => s._hasHydrated);
  const personaMode = useMacroMateStore((s) => s.personaMode);
  const weeklyBudgetVnd = useMacroMateStore((s) => s.weeklyBudgetVnd);
  const weeklyProteinGoalG = useMacroMateStore((s) => s.weeklyProteinGoalG);
  const hasConfiguredTargets = useMacroMateStore((s) => s.hasConfiguredTargets);
  const pocketItems = useMacroMateStore((s) => s.pocketItems);
  const scanHistory = useMacroMateStore((s) => s.scanHistory);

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
  const receipt = useRef<HTMLDialogElement>(null);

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

  function openTargetEditor() {
    setBudgetInput(String(budget));
    setProteinInput(String(proteinGoal));
    setEditingTargets((visible) => !visible);
  }

  const targetForm = (
    <form
      id="weekly-target-form"
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        handleSaveTargets();
      }}
    >
      <div className="grid grid-cols-2 gap-2.5">
        <label className="min-w-0 text-xs font-bold">
          Ngân sách (đ)
          <input type="number" inputMode="numeric" min={1} value={budgetInput} placeholder={String(budget)} onChange={(event) => setBudgetInput(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-xl border border-[#d7d4cb] bg-white px-2.5 text-base font-extrabold text-[var(--ink)] placeholder:text-[#6b7390]" />
        </label>
        <label className="min-w-0 text-xs font-bold">
          Mục tiêu đạm (g)
          <input type="number" inputMode="numeric" min={1} value={proteinInput} placeholder={String(proteinGoal)} onChange={(event) => setProteinInput(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-xl border border-[#d7d4cb] bg-white px-2.5 text-base font-extrabold text-[var(--ink)] placeholder:text-[#6b7390]" />
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={cn("min-h-11 min-w-0 grow rounded-full px-3 py-2 text-sm font-extrabold", isTargetsReady ? "bg-[var(--warm-soft)] text-[var(--ink)] hover:bg-[#ffe4d1]" : "bg-[var(--action)] text-white hover:bg-[#484c3f]")}>
          {isTargetsReady ? "Lưu mục tiêu" : "Bắt đầu theo dõi"}
        </button>
        {isTargetsReady && (
          <button
            type="button"
            onClick={() => {
              setHasConfiguredTargets(false);
              setEditingTargets(false);
            }}
            className="min-h-11 rounded-full border border-[#d2e0d1] px-3 py-2 text-sm font-bold text-[#5f6259] hover:bg-white"
          >
            Ẩn thanh trên
          </button>
        )}
      </div>
    </form>
  );

  return (
    <div className="space-y-4 sm:space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-[#e8e5df] pb-4 sm:pt-2">
        <div>
          <h1 className="text-3xl leading-none font-black tracking-[-0.055em] sm:text-5xl"><span className="text-[#206c44]">Mua đủ.</span> Trong tầm.</h1>
        </div>
        {items.length > 0 && (
          <Link href="/" className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#e8e5df] bg-white px-3.5 text-sm font-extrabold text-[var(--accent)] hover:bg-[#f7f5ef]">
            <Plus aria-hidden="true" className="size-4" /> Mua tiếp
          </Link>
        )}
      </header>

      {isTargetsReady && <div data-appear className="flex flex-wrap items-end justify-between gap-4 py-5">
        <div><p className="text-sm text-[#5f6259]">{totalSpent > budget ? "Vượt ngân sách tuần" : "Ngân sách còn lại"}</p><p aria-live="polite" className={cn("text-5xl font-black tracking-[-0.06em] tabular-nums sm:text-6xl", totalSpent > budget ? "text-rose-700" : "text-[#206c44]")}>{formatVnd(Math.abs(budget - totalSpent))}</p></div>
        <p className="text-sm font-bold text-[#8848a1]">{Math.round(totalProtein)} / {proteinGoal} g đạm tuần này</p>
      </div>}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-10">
        <section className="shopping-receipt min-w-0 overflow-hidden" aria-labelledby="basket-heading">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e8e5df] px-4 py-3.5 sm:px-5">
            <h2 id="basket-heading" className="flex min-w-0 items-center gap-2 text-xl font-black tracking-tight">
              Phiếu đi chợ
              <span className="rounded-full bg-[#fff0e5] px-2.5 py-1 text-xs font-extrabold tracking-normal text-[var(--accent)]">{items.length} món</span>
            </h2>
            {items.length > 0 && (
              <button type="button" onClick={clearPocket} className="min-h-10 rounded-lg px-2 text-sm font-bold text-[#5f6259] hover:bg-rose-50 hover:text-rose-700">
                Làm trống giỏ
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="px-5 py-8 text-center sm:py-12">
              <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#fff0df] text-[#9f4d24]">
                <ShoppingBag aria-hidden="true" className="size-7" />
              </span>
              <p className="mt-3 text-lg font-black">Giỏ hàng đang trống</p>
              <p className="mx-auto mt-1 max-w-xs text-sm leading-relaxed text-[#5f6259]">Quét hoặc so sánh một món rồi chọn <strong>Chốt bỏ giỏ</strong> để lưu vào đây.</p>
              <Link href="/" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--action)] px-4 text-sm font-extrabold text-white hover:bg-[#484c3f]">
                <ScanLine aria-hidden="true" className="size-4" /> Đi tới Quét Kệ
              </Link>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-[#ece9e1] px-4 sm:px-5">
                {items.map((item) => {
                  const metrics = getEffectiveProductMetrics(item.product, activePersona);
                  const grade = getGradeStyle(metrics.grade);
                  const name = item.product.extraction.product_name;
                  return (
                    <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-3.5">
                      <div className="flex min-w-0 flex-1 basis-[12rem] items-start gap-2.5">
                        <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl text-sm font-black", grade.bg, grade.text)} aria-label={`Hạng ${metrics.grade}`}>{metrics.grade}</span>
                        <div className="min-w-0">
                          <p className="text-sm leading-snug font-extrabold">{name}</p>
                          <p className="mt-1 text-xs text-[#5f6259] tabular-nums">
                            {formatVnd(metrics.effectivePriceVnd * item.quantity)} · <span className="font-extrabold text-[#155a4f]">{Math.round(metrics.totalProteinG * item.quantity)} g đạm</span>
                          </p>
                        </div>
                      </div>
                      <div className="ml-auto flex items-center gap-1.5">
                        <div className="flex items-center rounded-full border border-[#e8e5df] bg-[#f8f9fd]">
                          <button type="button" onClick={() => updatePocketQty(item.id, -1)} aria-label={`Giảm số lượng: ${name}`} className="flex size-10 items-center justify-center rounded-full text-[#3551b7] hover:bg-[#edf0ff]">
                            <Minus aria-hidden="true" className="size-4" />
                          </button>
                          <span className="min-w-6 text-center text-sm font-black tabular-nums">{item.quantity}</span>
                          <button type="button" onClick={() => updatePocketQty(item.id, 1)} aria-label={`Tăng số lượng: ${name}`} className="flex size-10 items-center justify-center rounded-full text-[#3551b7] hover:bg-[#edf0ff]">
                            <Plus aria-hidden="true" className="size-4" />
                          </button>
                        </div>
                        <button type="button" onClick={() => removeFromPocket(item.id)} aria-label={`Xóa khỏi giỏ: ${name}`} className="flex size-10 shrink-0 items-center justify-center rounded-full text-[#5f6259] hover:bg-rose-50 hover:text-rose-700">
                          <Trash2 aria-hidden="true" className="size-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-[#e8e5df] bg-white px-4 py-3.5 sm:px-5">
                <div>
                  <p className="text-xs font-semibold text-[#5f6259]">Tổng chi phí</p>
                  <p className="text-2xl leading-tight font-black tracking-tight tabular-nums">{formatVnd(totalSpent)}</p>
                </div>
                <button type="button" onClick={() => receipt.current?.showModal()} className="section-action inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--action)] px-4 text-sm font-extrabold text-white hover:bg-[#484c3f] sm:w-fit">
                  <ReceiptText aria-hidden="true" className="size-4" /> Xem tóm tắt MoMo
                </button>
              </div>
            </>
          )}
        </section>

        <section data-appear aria-labelledby="weekly-heading" className={cn("min-w-0 space-y-4 p-4 sm:p-5", isTargetsReady ? "rounded-[26px] border border-[#dde9df] bg-[#f4faf3] text-[var(--ink)]" : "paper-panel")}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", isTargetsReady ? "bg-[var(--warm-soft)] text-[var(--ink)]" : "bg-[#fff0e5] text-[var(--accent)]")}>
                <Target aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h2 id="weekly-heading" className="text-xl leading-tight font-black tracking-tight">Mục tiêu tuần</h2>
                <p className={cn("mt-0.5 text-xs", isTargetsReady ? "text-[#5f6259]" : "text-[#5f6259]")}>Ngân sách và lượng đạm</p>
              </div>
            </div>
            {isTargetsReady && (
              <button type="button" onClick={openTargetEditor} aria-label="Chỉnh mục tiêu tuần" aria-expanded={editingTargets} className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[#d2e0d1] hover:bg-white">
                <Settings2 aria-hidden="true" className="size-5" />
              </button>
            )}
          </div>

          {isTargetsReady ? (
            <>
              <div className="space-y-3.5 rounded-2xl bg-white px-3.5 py-3 sm:px-4">
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <span className="text-xs font-bold text-[#5f6259]">Chi tiêu</span>
                    <span className="text-sm font-black tabular-nums">{formatVnd(totalSpent)} <span className="font-medium text-[#5f6259]">/ {formatVnd(budget)}</span></span>
                  </div>
                  <progress aria-label="Ngân sách tuần" max={Math.max(1, budget)} value={Math.min(totalSpent, Math.max(1, budget))} className="mt-1.5 block h-2 w-full appearance-none overflow-hidden rounded-full bg-[#f5ede6] [&::-moz-progress-bar]:bg-[#c95429] [&::-webkit-progress-bar]:bg-[#f5ede6] [&::-webkit-progress-value]:bg-[#c95429]" />
                </div>
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <span className="text-xs font-bold text-[#5f6259]">Lượng đạm</span>
                    <span className="text-sm font-black tabular-nums">{Math.round(totalProtein)} g <span className="font-medium text-[#5f6259]">/ {proteinGoal} g</span></span>
                  </div>
                  <progress aria-label="Mục tiêu đạm trong tuần" max={Math.max(1, proteinGoal)} value={Math.min(totalProtein, Math.max(1, proteinGoal))} className="mt-1.5 block h-2 w-full appearance-none overflow-hidden rounded-full bg-[#e9e5ed] [&::-moz-progress-bar]:bg-[#8848a1] [&::-webkit-progress-bar]:bg-[#e9e5ed] [&::-webkit-progress-value]:bg-[#8848a1]" />
                </div>
              </div>
              <dl className="space-y-2 px-0.5">
                <div className="flex flex-wrap justify-between gap-1.5 text-sm">
                  <dt className="text-[#5f6259]">Tiết kiệm so với giá kệ</dt>
                  <dd className="font-black text-[#206c44] tabular-nums">{formatVnd(totalSaved)}</dd>
                </div>
                {avgCostPer10g !== null && (
                  <div className="flex flex-wrap justify-between gap-1.5 border-t border-[#dae7dc] pt-2 text-sm">
                    <dt className="text-[#5f6259]">Giá đạm trung bình</dt>
                    <dd className="font-black tabular-nums">{formatVnd(avgCostPer10g)} / 10 g<span className="block text-right text-xs font-medium text-[#5f6259]">{totalCalories} kcal cả giỏ</span></dd>
                  </div>
                )}
              </dl>
              {editingTargets && <div className="border-t border-[#dae7dc] pt-3.5">{targetForm}</div>}
            </>
          ) : (
            <>
              <div>
                <p className="mb-2 text-xs font-extrabold text-[#5f6259]">Chọn nhanh hoặc tự đặt mục tiêu</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {WEEKLY_PRESETS.map((preset) => (
                    <button key={preset.label} type="button" onClick={() => setWeeklyTargets(preset.budget, preset.protein)} className="min-w-0 rounded-xl border border-[#e8e5df] bg-[#f7f5ef] px-1.5 py-2.5 text-left hover:border-[#9eabff] hover:bg-[#ecefff] sm:px-2.5">
                      <span className="block text-xs font-black">{preset.label}</span>
                      <span className="mt-1 block text-[11px] font-semibold text-[#5f6259] tabular-nums">{formatVnd(preset.budget)}</span>
                      <span className="block text-[11px] font-semibold text-[#5f6259] tabular-nums">{preset.protein} g đạm</span>
                    </button>
                  ))}
                </div>
              </div>
              {targetForm}
            </>
          )}
        </section>
      </div>

      {history.length > 0 && (
        <section aria-labelledby="pocket-history" className="paper-panel px-4 py-3.5 sm:px-5">
          <h2 id="pocket-history" className="flex items-center gap-2 text-lg font-black tracking-tight">
            <History aria-hidden="true" className="size-4 text-[var(--accent)]" /> Lịch sử quét gần đây
          </h2>
          <ul className="mt-2 divide-y divide-[#ece9e1]">
            {history.slice(0, 6).map((item) => {
              const metrics = getEffectiveProductMetrics(item, activePersona);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentProduct(item, false);
                      router.push("/");
                    }}
                    className="flex min-h-12 w-full items-center justify-between gap-3 rounded-lg px-1 py-2 text-left text-sm font-semibold hover:bg-[#f7f5ef]"
                  >
                    <span className="min-w-0">{item.extraction.product_name}</span>
                    <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-[#445298]">Hạng {metrics.grade} <ChevronRight aria-hidden="true" className="size-4" /></span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <dialog ref={receipt} aria-labelledby="receipt-heading" className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[27rem] overflow-auto rounded-3xl border-0 bg-white p-0 text-[var(--ink)] backdrop:bg-[#141a43]/65">
        <div className="border-b border-[#f1d9e9] bg-[#fff0f8] p-4 sm:p-5">
          <span className="flex size-10 items-center justify-center rounded-xl bg-white text-[#a50064]"><ReceiptText aria-hidden="true" className="size-5" /></span>
          <h2 id="receipt-heading" className="mt-3 text-xl font-black tracking-tight">Tóm tắt chi tiêu MoMo</h2>
          <p className="mt-1 text-sm leading-relaxed text-[#663757]">Mô phỏng ghi nhận chi tiêu vào mục <strong>Ăn uống lành mạnh</strong>.</p>
        </div>
        <dl className="divide-y divide-[#e8e5df] px-4 pt-2 text-sm sm:px-5">
          <div className="flex justify-between gap-3 py-3"><dt>Tổng hóa đơn dự kiến</dt><dd className="font-black tabular-nums">{formatVnd(totalSpent)}</dd></div>
          <div className="flex justify-between gap-3 py-3"><dt>Tổng lượng đạm</dt><dd className="font-black tabular-nums">{Math.round(totalProtein)} g</dd></div>
          <div className="flex justify-between gap-3 py-3"><dt>Tiết kiệm so với giá kệ</dt><dd className="font-black text-[#a50064] tabular-nums">{formatVnd(totalSaved)}</dd></div>
        </dl>
        <form method="dialog" className="p-4 pt-2 sm:p-5 sm:pt-2">
          <button className="min-h-11 w-full rounded-full bg-[var(--action)] px-4 text-sm font-extrabold text-white hover:bg-[#484c3f]">Đóng mô phỏng</button>
        </form>
      </dialog>
    </div>
  );
}
