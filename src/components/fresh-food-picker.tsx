"use client";

import { CheckCircle2, Search, Store } from "lucide-react";
import { useMemo, useState } from "react";
import { FRESH_FOODS_VN, FRESH_FOOD_GROUP_LABELS } from "@/data/fresh-foods-vn";
import {
  computeProductMetrics,
  createAnalyzedProductFromFreshFood,
} from "@/lib/nutrition-math";
import { cn, formatVnd } from "@/lib/utils";
import { useMacroMateStore } from "@/store/use-macromate-store";
import type { FreshFoodGroup, FreshFoodItem } from "@/types/macromate";

const GROUPS: Array<{ id: FreshFoodGroup | "all"; label: string }> = [
  { id: "all", label: "Tất cả" },
  { id: "thit_gia_cam", label: FRESH_FOOD_GROUP_LABELS.thit_gia_cam },
  { id: "trung_dau", label: FRESH_FOOD_GROUP_LABELS.trung_dau },
  { id: "hai_san", label: FRESH_FOOD_GROUP_LABELS.hai_san },
  { id: "tinh_bot_sach", label: FRESH_FOOD_GROUP_LABELS.tinh_bot_sach },
];

export function FreshFoodPicker() {
  const personaMode = useMacroMateStore((s) => s.personaMode);
  const hydrated = useMacroMateStore((s) => s._hasHydrated);
  const setCurrentProduct = useMacroMateStore((s) => s.setCurrentProduct);

  const [activeGroup, setActiveGroup] = useState<FreshFoodGroup | "all">("all");
  const [query, setQuery] = useState("");
  const [selectedFood, setSelectedFood] = useState<FreshFoodItem>(
    FRESH_FOODS_VN[0]
  );
  const [priceInput, setPriceInput] = useState<string>(
    String(FRESH_FOODS_VN[0].defaultPriceVnd)
  );

  const filteredFoods = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FRESH_FOODS_VN.filter((f) => {
      const matchGroup = activeGroup === "all" || f.group === activeGroup;
      const matchQuery = !q || f.nameVi.toLowerCase().includes(q);
      return matchGroup && matchQuery;
    });
  }, [activeGroup, query]);

  const handleSelectFood = (food: FreshFoodItem) => {
    setSelectedFood(food);
    setPriceInput(String(food.defaultPriceVnd));
  };

  const handleAnalyzeFresh = () => {
    const price =
      Number(priceInput.replace(/\D/g, "")) || selectedFood.defaultPriceVnd;
    const product = createAnalyzedProductFromFreshFood(selectedFood, price);
    setCurrentProduct(product, true);
  };

  const previewProduct = useMemo(() => {
    const price =
      Number(priceInput.replace(/\D/g, "")) || selectedFood.defaultPriceVnd;
    return createAnalyzedProductFromFreshFood(selectedFood, price);
  }, [selectedFood, priceInput]);

  const previewMetrics = computeProductMetrics(previewProduct.extraction, {
    personaMode: hydrated ? personaMode : "gym",
  });

  return (
    <div className="space-y-3.5">
      <div className="flex items-start gap-2.5 rounded-2xl bg-emerald-50 p-3 text-[13px] leading-relaxed text-emerald-900 ring-1 ring-emerald-200">
        <Store className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
        <p>
          Đồ tươi sống ở chợ không có nhãn dinh dưỡng. Chọn món &amp; nhập giá,
          app dùng số liệu chuẩn <strong>Viện Dinh dưỡng VN</strong>.
        </p>
      </div>

      {/* Search & Group Filter */}
      <div className="relative">
        <Search className="absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm ức gà, trứng, đậu phụ, cá basa..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-10 text-sm text-slate-900 outline-none focus:border-[#d82d8b] focus:bg-white"
        />
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
        {GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setActiveGroup(g.id)}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition",
              activeGroup === g.id
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            )}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* Food grid list */}
      <div className="grid max-h-60 grid-cols-2 gap-2 overflow-y-auto pr-0.5">
        {filteredFoods.map((food) => {
          const isSelected = selectedFood.id === food.id;
          return (
            <button
              key={food.id}
              type="button"
              onClick={() => handleSelectFood(food)}
              className={cn(
                "flex flex-col items-start rounded-xl border p-3 text-left transition",
                isSelected
                  ? "border-[#d82d8b] bg-pink-50/70 ring-1 ring-[#d82d8b]"
                  : "border-slate-200 bg-white hover:bg-slate-50"
              )}
            >
              <span className="line-clamp-1 text-[13.5px] font-bold text-slate-900">
                {food.nameVi}
              </span>
              <span className="mt-1 text-xs text-slate-500">
                {food.per100g.protein_g}g đạm/100g • {food.unitLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected food quick price */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-sm font-extrabold text-slate-900">
              {selectedFood.nameVi}
            </div>
            <div className="text-xs text-slate-500">
              Giá {selectedFood.unitLabel} (~{selectedFood.edibleGramsPerUnit}
              {selectedFood.unitType} ăn được)
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500">Ước tính</div>
            <div className="text-sm font-extrabold text-emerald-700">
              {previewMetrics.costPer10gProtein
                ? `${formatVnd(previewMetrics.costPer10gProtein)}/10g`
                : "—"}
            </div>
          </div>
        </div>

        <div className="mt-2.5 flex items-center gap-2">
          <input
            type="number"
            inputMode="numeric"
            value={priceInput}
            onChange={(e) => setPriceInput(e.target.value)}
            className="min-h-[46px] min-w-0 w-full flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-base font-bold text-slate-900 outline-none focus:border-[#d82d8b]"
          />
          <button
            type="button"
            onClick={handleAnalyzeFresh}
            className="flex min-h-[46px] shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-[13px] font-bold text-white transition hover:bg-slate-800"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            Xem chi tiết
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-2">
          {selectedFood.presetPricesVnd.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setPriceInput(String(preset))}
              className={cn(
                "rounded-xl px-3 py-1.5 text-xs font-bold",
                Number(priceInput) === preset
                  ? "bg-[#d82d8b] text-white"
                  : "bg-white text-slate-700 ring-1 ring-slate-200"
              )}
            >
              {formatVnd(preset)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
