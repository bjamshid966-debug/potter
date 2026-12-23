import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Category } from "./data";

export type SortKey = "default" | "price-asc" | "price-desc";

export interface Line {
  key: string;
  id: string; // id товара или "custom"
  glaze: string;
  qty: number;
  custom?: { profile: number[]; price: number; label: string };
}

interface ShopState {
  lines: Line[];
  drawer: boolean;
  add: (l: Omit<Line, "key" | "qty">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  setDrawer: (v: boolean) => void;
}

export const useShop = create<ShopState>()(
  persist(
    (set) => ({
      lines: [],
      drawer: false,
      add: (l, qty = 1) =>
        set((s) => {
          const key = l.custom ? `custom-${l.custom.label}-${l.glaze}` : `${l.id}-${l.glaze}`;
          const ex = s.lines.find((x) => x.key === key);
          const lines = ex
            ? s.lines.map((x) => (x.key === key ? { ...x, qty: Math.min(x.qty + qty, 20) } : x))
            : [...s.lines, { ...l, key, qty }];
          return { lines, drawer: true };
        }),
      setQty: (key, qty) =>
        set((s) => ({ lines: qty <= 0 ? s.lines.filter((x) => x.key !== key) : s.lines.map((x) => (x.key === key ? { ...x, qty: Math.min(qty, 20) } : x)) })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((x) => x.key !== key) })),
      clear: () => set({ lines: [] }),
      setDrawer: (drawer) => set({ drawer }),
    }),
    { name: "obzhig-cart", skipHydration: true, partialize: (s) => ({ lines: s.lines }) }
  )
);

interface UiState {
  category: Category | "all";
  glaze: string | "all";
  sort: SortKey;
  openId: string | null;
  shape: number[];
  shapeGlaze: string;
  setCategory: (c: Category | "all") => void;
  setGlaze: (g: string | "all") => void;
  setSort: (s: SortKey) => void;
  open: (id: string | null) => void;
  setShapeAt: (i: number, r: number) => void;
  setShapeGlaze: (g: string) => void;
  reset: () => void;
}

export const useUi = create<UiState>((set) => ({
  category: "all",
  glaze: "all",
  sort: "default",
  openId: null,
  shape: [0.5, 0.58, 0.82, 1, 0.9, 0.62, 0.5],
  shapeGlaze: "celadon",
  setCategory: (category) => set({ category }),
  setGlaze: (glaze) => set({ glaze }),
  setSort: (sort) => set({ sort }),
  open: (openId) => set({ openId }),
  setShapeAt: (i, r) => set((s) => ({ shape: s.shape.map((v, k) => (k === i ? r : v)) })),
  setShapeGlaze: (shapeGlaze) => set({ shapeGlaze }),
  reset: () => set({ category: "all", glaze: "all", sort: "default" }),
}));
