"use client";

import {
  ArrowUpRight,
  Check,
  Crown,
  FlaskConical,
  Plus,
  Scale,
  ScanLine,
  ShoppingBag,
  X,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { JUDGE_DEMO_SCENARIOS } from "@/data/judge-demo-items";
import { compareProducts } from "@/lib/compare-engine";
import { cn, formatVnd, PERSONA_META } from "@/lib/utils";
import { useMacroMateStore } from "@/store/use-macromate-store";

export function CompareBoard() {
  const hydrated = useMacroMateStore((s) => s._hasHydrated);
  const personaMode = useMacroMateStore((s) => s.personaMode);
  const compareItems = useMacroMateStore((s) => s.compareItems);
  const scanHistory = useMacroMateStore((s) => s.scanHistory);
  const removeFromCompare = useMacroMateStore((s) => s.removeFromCompare);
  const addToCompare = useMacroMateStore((s) => s.addToCompare);
  const clearCompare = useMacroMateStore((s) => s.clearCompare);
  const loadCompareSet = useMacroMateStore((s) => s.loadCompareSet);
  const addToPocket = useMacroMateStore((s) => s.addToPocket);
  const showJudgeDemo = useMacroMateStore((s) => s.showJudgeDemo);
  const setShowJudgeDemo = useMacroMateStore((s) => s.setShowJudgeDemo);

  const [addedId, setAddedId] = useState<string | null>(null);

  const activePersona = hydrated ? personaMode : "gym";
  const isDemoOn = hydrated ? showJudgeDemo : false;
  const items = hydrated ? compareItems : [];
  const history = hydrated ? scanHistory : [];

  const result = useMemo(
    () => compareProducts(items, activePersona),
    [items, activePersona],
  );

  const [activeMetric, setActiveMetric] = useState("cost");
  const metricRows = [
    {
      key: "cost",
      label: "Chi phí / 10 g đạm",
      lower: true,
      values: result.items.map(({ metrics: m }) => m.costPer10gProtein),
      format: (v: number) => formatVnd(v),
    },
    {
      key: "density",
      label: "Mật độ đạm",
      lower: false,
      values: result.items.map(({ metrics: m }) => m.proteinDensityPct),
      format: (v: number) => `${v}%`,
    },
    {
      key: "sugar",
      label: "Tỷ lệ đường / kcal",
      lower: true,
      values: result.items.map(({ metrics: m }) =>
        m.hasSugarData ? m.sugarRatioPct : null,
      ),
      format: (v: number) => `${v}%`,
    },
  ];

  const demoBattles = JUDGE_DEMO_SCENARIOS.filter((s) => s.mode === "compare");

  const handlePocketWinner = (productId: string) => {
    const found = items.find((i) => i.id === productId);
    if (!found) return;
    addToPocket(found);
    setAddedId(productId);
    setTimeout(() => setAddedId(null), 1800);
  };

  const addableHistory = history
    .filter((entry) => !items.some((item) => item.id === entry.id))
    .slice(0, 4);
  const winnerId = result.overallWinnerId;
  const enoughToCompare = items.length >= 2;

  return (
    <div className="space-y-4 sm:space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-[#e8e5df] pb-4 sm:pt-2">
        <div>
          <h1 className="text-3xl leading-none font-black tracking-[-0.055em] sm:text-5xl">
            <span className="text-[var(--accent)]">Chọn món.</span> Đáng tiền.
          </h1>
          <p className="mt-2 text-sm text-[#5f6259]">
            {PERSONA_META[activePersona].labelVi}{" "}
            <span aria-hidden="true">·</span> {items.length}/3 món
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCompare}
            className="min-h-11 rounded-full border border-[#e8e5df] px-4 text-sm font-bold"
          >
            Xóa hết
          </button>
        )}
      </header>
      {items.length > 0 && (
        <section
          data-appear
          className="overflow-hidden rounded-[26px] bg-[#f5f5f5]"
          aria-label="Bảng so sánh"
        >
          <p className="px-5 pt-5 text-sm text-[#5f6259]">
            Chạm một chỉ số để xem món có giá trị tốt nhất.
          </p>
          <div
            className="overflow-x-auto p-3 sm:p-5"
            tabIndex={0}
            aria-label="Cuộn bảng so sánh sản phẩm"
          >
            <table className="w-full min-w-[540px] table-fixed border-collapse text-left">
              <caption className="sr-only">
                So sánh dinh dưỡng và giá sản phẩm
              </caption>
              <thead>
                <tr>
                  <th className="w-[140px] p-3 text-xs font-medium text-[#5f6259]">
                    {PERSONA_META[activePersona].labelVi}
                  </th>
                  {result.items.map(({ product, metrics, badges }) => (
                    <th scope="col" key={product.id} className="align-top p-3">
                      <button
                        type="button"
                        onClick={() => removeFromCompare(product.id)}
                        aria-label={`Bỏ khỏi so kèo: ${product.extraction.product_name}`}
                        className="mb-2 flex size-11 items-center justify-center rounded-full bg-white"
                      >
                        <X className="size-4" />
                      </button>
                      <span className="block text-base leading-snug font-black">
                        {product.extraction.product_name}
                      </span>
                      <span className="mt-2 block text-xs font-normal text-[#5f6259]">
                        {metrics.totalNetAmount}
                        {metrics.unitType} ·{" "}
                        {metrics.hasPrice
                          ? formatVnd(metrics.effectivePriceVnd)
                          : "Chưa có giá"}
                      </span>
                      <span className="mt-2 block text-xs font-bold">
                        Hạng {metrics.grade}
                        {enoughToCompare && product.id === winnerId
                          ? " · Khuyên mua"
                          : ""}
                      </span>
                      <span className="mt-2 block text-xs font-normal">
                        {metrics.totalProteinG} g đạm ·{" "}
                        {metrics.hasSugarData
                          ? `${metrics.totalSugarG} g đường`
                          : "Không ghi đường"}
                      </span>
                      {badges.includes("economic_king") && (
                        <span className="block text-xs text-[#206c44]">
                          Vua kinh tế
                        </span>
                      )}
                      {badges.includes("clean_protein_king") && (
                        <span className="block text-xs text-[#8848a1]">
                          Vua đạm sạch
                        </span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {metricRows.map((row) => {
                  const valid = row.values.filter(
                    (v): v is number => v !== null,
                  );
                  const best = row.lower
                    ? Math.min(...valid)
                    : Math.max(...valid);
                  return (
                    <tr key={row.key} className="border-t border-[#e4e2dc]">
                      <th scope="row" className="p-1">
                        <button
                          type="button"
                          aria-pressed={activeMetric === row.key}
                          onClick={() => setActiveMetric(row.key)}
                          className={cn(
                            "min-h-12 w-full rounded-xl px-3 py-3 text-left text-xs font-bold",
                            activeMetric === row.key &&
                              "bg-white text-[var(--accent)]",
                          )}
                        >
                          {row.label}
                        </button>
                      </th>
                      {row.values.map((value, index) => {
                        const highlighted =
                          activeMetric === row.key &&
                          value !== null &&
                          value === best &&
                          valid.length >= 2;
                        return (
                          <td
                            key={result.items[index].product.id}
                            className={cn(
                              "p-3 text-lg font-black tabular-nums transition-colors",
                              highlighted && "bg-[#e2f3e6] text-[#206c44]",
                            )}
                          >
                            {value === null
                              ? "Chưa đủ dữ liệu"
                              : row.format(value)}
                            {highlighted && (
                              <span className="block text-[10px] font-semibold">
                                Tốt nhất chỉ số này
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {enoughToCompare ? (
        <section
          data-appear
          aria-labelledby="comparison-verdict"
          className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-[26px] bg-[#fff0e5] p-4 text-[var(--ink)] sm:p-6"
        >
          <div className="min-w-0 flex-1 basis-[21rem]">
            <p className="flex items-center gap-1.5 text-xs font-extrabold text-[var(--accent)]">
              <Crown aria-hidden="true" className="size-4" />
              Gợi ý chọn mua
            </p>
            <h2
              id="comparison-verdict"
              className="mt-2 text-xl leading-snug font-black tracking-tight sm:text-2xl"
            >
              {result.headlineVi}
            </h2>
            <p className="mt-1.5 max-w-[43rem] text-sm leading-relaxed text-[#63594e]">
              {result.detailVi}
            </p>
          </div>
          {winnerId && (
            <button
              type="button"
              onClick={() => handlePocketWinner(winnerId)}
              className="section-action inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--warm-soft)] px-4 py-2 text-sm font-extrabold text-[var(--ink)] hover:bg-[#ffe4d1] sm:w-auto"
            >
              {addedId === winnerId ? (
                <Check aria-hidden="true" className="size-4" />
              ) : (
                <ShoppingBag aria-hidden="true" className="size-4" />
              )}
              {addedId === winnerId
                ? "Đã thêm vào giỏ"
                : "Thêm món thắng vào giỏ"}
            </button>
          )}
        </section>
      ) : items.length === 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#ebe6df] bg-[#f7f5ef] px-4 py-2">
          <p className="text-sm font-semibold">
            Thêm một món để thấy món nào đáng mua hơn.
          </p>
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-1.5 text-sm font-extrabold text-[var(--accent)] hover:underline"
          >
            Quét thêm <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      ) : (
        <section
          className="paper-panel px-5 py-9 text-center sm:py-14"
          aria-labelledby="empty-compare"
        >
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#e8ebff] text-[var(--accent)]">
            <Scale aria-hidden="true" className="size-7" />
          </span>
          <h2
            id="empty-compare"
            className="mt-4 text-xl font-black tracking-tight sm:text-2xl"
          >
            Chưa có sản phẩm để so sánh
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[#5f6259]">
            Thêm 2–3 món từ Quét Kệ hoặc Chợ Tươi Sống để so giá và lượng đạm.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--action)] px-4 text-sm font-extrabold text-white hover:bg-[#484c3f]"
            >
              <ScanLine aria-hidden="true" className="size-4" /> Quay lại Quét
              Kệ
            </Link>
            {!isDemoOn && hydrated && (
              <button
                type="button"
                onClick={() => setShowJudgeDemo(true)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#e8e5df] px-4 text-sm font-bold hover:bg-[#f7f5ef]"
              >
                <FlaskConical
                  aria-hidden="true"
                  className="size-4 text-[var(--accent)]"
                />{" "}
                Thử kèo mẫu
              </button>
            )}
          </div>
        </section>
      )}

      {items.length < 3 && addableHistory.length > 0 && (
        <section
          aria-labelledby="compare-history"
          className="paper-panel p-4 sm:p-5"
        >
          <h2 id="compare-history" className="font-black tracking-tight">
            Thêm từ lịch sử quét
          </h2>
          <ul className="mt-2 divide-y divide-[#e8e5df]">
            {addableHistory.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={() => addToCompare(entry)}
                  className="flex min-h-12 w-full items-center justify-between gap-3 rounded-lg px-1 py-2 text-left text-sm font-semibold hover:bg-[#f7f5ef]"
                >
                  <span>{entry.extraction.product_name}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-bold text-[var(--accent)]">
                    <Plus aria-hidden="true" className="size-4" /> Thêm
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {isDemoOn && (
        <section
          className="border-t border-[#e8e5df] pt-3.5"
          aria-labelledby="compare-examples"
        >
          <h2
            id="compare-examples"
            className="flex items-center gap-1.5 text-sm font-extrabold"
          >
            <FlaskConical
              aria-hidden="true"
              className="size-4 text-[#9e441e]"
            />{" "}
            Kèo mẫu
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {demoBattles.map((battle) => (
              <button
                key={battle.id}
                type="button"
                onClick={() =>
                  loadCompareSet(battle.items.map((entry) => entry.product))
                }
                className="min-h-10 rounded-full bg-[#ffeddc] px-3 py-1.5 text-left text-xs font-extrabold text-[#733817] hover:bg-[#ffe2c5]"
              >
                {battle.titleVi}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
