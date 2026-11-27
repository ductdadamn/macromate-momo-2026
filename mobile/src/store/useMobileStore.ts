import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  AnalyzedProduct,
  PackOverride,
  PersonaMode,
  PocketItem,
  PriceOverride,
} from "../core/types/macromate";

interface MobileMacroMateState {
  personaMode: PersonaMode;
  weeklyBudgetVnd: number;
  weeklyProteinGoalG: number;
  hasConfiguredTargets: boolean;
  showJudgeDemo: boolean;

  currentProduct: AnalyzedProduct | null;
  scanHistory: AnalyzedProduct[];
  compareItems: AnalyzedProduct[];
  pocketItems: PocketItem[];

  setPersonaMode: (mode: PersonaMode) => void;
  setWeeklyTargets: (budgetVnd: number, proteinGoalG: number) => void;
  setHasConfiguredTargets: (configured: boolean) => void;
  setShowJudgeDemo: (show: boolean) => void;
  toggleJudgeDemo: () => void;

  setCurrentProduct: (product: AnalyzedProduct, saveToHistory?: boolean) => void;
  clearCurrentProduct: () => void;
  updateCurrentPriceOverride: (priceOverride: PriceOverride | null) => void;
  updateCurrentPackOverride: (packOverride: PackOverride | null) => void;

  addToCompare: (product: AnalyzedProduct) => void;
  removeFromCompare: (productId: string) => void;
  clearCompare: () => void;
  loadCompareSet: (products: AnalyzedProduct[]) => void;

  addToPocket: (product: AnalyzedProduct) => void;
  updatePocketQty: (pocketItemId: string, delta: number) => void;
  removeFromPocket: (pocketItemId: string) => void;
  clearPocket: () => void;
}

function upsertHistory(
  history: AnalyzedProduct[],
  item: AnalyzedProduct
): AnalyzedProduct[] {
  const filtered = history.filter((x) => x.id !== item.id);
  return [item, ...filtered].slice(0, 20);
}

export const useMobileStore = create<MobileMacroMateState>()(
  persist(
    (set, get) => ({
      personaMode: "gym",
      weeklyBudgetVnd: 600_000,
      weeklyProteinGoalG: 840,
      hasConfiguredTargets: false,
      showJudgeDemo: false,

      currentProduct: null,
      scanHistory: [],
      compareItems: [],
      pocketItems: [],

      setPersonaMode: (mode) => set({ personaMode: mode }),

      setWeeklyTargets: (budgetVnd, proteinGoalG) =>
        set({
          weeklyBudgetVnd: Math.max(50_000, Math.round(budgetVnd)),
          weeklyProteinGoalG: Math.max(50, Math.round(proteinGoalG)),
          hasConfiguredTargets: true,
        }),

      setHasConfiguredTargets: (configured) =>
        set({ hasConfiguredTargets: configured }),

      setShowJudgeDemo: (show) => set({ showJudgeDemo: show }),

      toggleJudgeDemo: () =>
        set((state) => ({ showJudgeDemo: !state.showJudgeDemo })),

      setCurrentProduct: (product, saveToHistory = true) =>
        set((state) => ({
          currentProduct: product,
          scanHistory: saveToHistory
            ? upsertHistory(state.scanHistory, product)
            : state.scanHistory,
        })),

      clearCurrentProduct: () => set({ currentProduct: null }),

      updateCurrentPriceOverride: (priceOverride) =>
        set((state) => {
          if (!state.currentProduct) return state;
          const updated: AnalyzedProduct = {
            ...state.currentProduct,
            priceOverride,
          };
          return {
            currentProduct: updated,
            scanHistory: upsertHistory(state.scanHistory, updated),
            compareItems: state.compareItems.map((c) =>
              c.id === updated.id ? updated : c
            ),
          };
        }),

      updateCurrentPackOverride: (packOverride) =>
        set((state) => {
          if (!state.currentProduct) return state;
          const updated: AnalyzedProduct = {
            ...state.currentProduct,
            packOverride,
          };
          return {
            currentProduct: updated,
            scanHistory: upsertHistory(state.scanHistory, updated),
            compareItems: state.compareItems.map((c) =>
              c.id === updated.id ? updated : c
            ),
          };
        }),

      addToCompare: (product) => {
        const current = get().compareItems;
        if (current.some((c) => c.id === product.id)) {
          set({
            compareItems: current.map((c) =>
              c.id === product.id ? product : c
            ),
          });
          return;
        }
        const next =
          current.length >= 3
            ? [...current.slice(1), product]
            : [...current, product];
        set({ compareItems: next });
      },

      removeFromCompare: (productId) =>
        set((state) => ({
          compareItems: state.compareItems.filter((c) => c.id !== productId),
        })),

      clearCompare: () => set({ compareItems: [] }),

      loadCompareSet: (products) =>
        set((state) => {
          let nextHistory = state.scanHistory;
          for (const p of products) {
            nextHistory = upsertHistory(nextHistory, p);
          }
          return {
            compareItems: products.slice(0, 3),
            scanHistory: nextHistory,
          };
        }),

      addToPocket: (product) =>
        set((state) => {
          const existing = state.pocketItems.find(
            (p) => p.product.id === product.id
          );
          if (existing) {
            return {
              pocketItems: state.pocketItems.map((p) =>
                p.id === existing.id
                  ? { ...p, product, quantity: p.quantity + 1 }
                  : p
              ),
            };
          }
          const newItem: PocketItem = {
            id: `pocket-${product.id}-${Date.now()}`,
            product,
            quantity: 1,
            addedAt: new Date().toISOString(),
          };
          return { pocketItems: [newItem, ...state.pocketItems] };
        }),

      updatePocketQty: (pocketItemId, delta) =>
        set((state) => ({
          pocketItems: state.pocketItems
            .map((item) =>
              item.id === pocketItemId
                ? { ...item, quantity: item.quantity + delta }
                : item
            )
            .filter((item) => item.quantity > 0),
        })),

      removeFromPocket: (pocketItemId) =>
        set((state) => ({
          pocketItems: state.pocketItems.filter((i) => i.id !== pocketItemId),
        })),

      clearPocket: () => set({ pocketItems: [] }),
    }),
    {
      name: "macromate-mobile-v1",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        personaMode: state.personaMode,
        weeklyBudgetVnd: state.weeklyBudgetVnd,
        weeklyProteinGoalG: state.weeklyProteinGoalG,
        hasConfiguredTargets: state.hasConfiguredTargets,
        showJudgeDemo: state.showJudgeDemo,
        scanHistory: state.scanHistory,
        compareItems: state.compareItems,
        pocketItems: state.pocketItems,
      }),
    }
  )
);
