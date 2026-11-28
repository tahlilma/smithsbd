"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine = {
  key: string;
  productId: number;
  variantId: number | null;
  slug: string;
  name: string;
  variant: string | null;
  price: number;
  image: string | null;
  qty: number;
};

type CartState = {
  lines: CartLine[];
  open: boolean;
  add: (l: Omit<CartLine, "key" | "qty">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  setOpen: (o: boolean) => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      open: false,
      add: (l, qty = 1) =>
        set((s) => {
          const key = l.productId + ":" + (l.variantId ?? 0);
          const found = s.lines.find((x) => x.key === key);
          const lines = found
            ? s.lines.map((x) => (x.key === key ? { ...x, qty: Math.min(50, x.qty + qty) } : x))
            : [...s.lines, { ...l, key, qty }];
          return { lines, open: true };
        }),
      setQty: (key, qty) => set((s) => ({ lines: s.lines.map((x) => (x.key === key ? { ...x, qty: Math.max(1, Math.min(50, qty)) } : x)) })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((x) => x.key !== key) })),
      clear: () => set({ lines: [] }),
      setOpen: (open) => set({ open }),
    }),
    { name: "smiths-cart", partialize: (s) => ({ lines: s.lines }) },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty, 0);
export const cartTotal = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty * l.price, 0);

type ListState = { ids: string[]; toggle: (slug: string) => void; has: (slug: string) => boolean; clear: () => void };
const makeList = (name: string, max = 200) =>
  create<ListState>()(
    persist(
      (set, get) => ({
        ids: [],
        toggle: (slug) => set((s) => ({ ids: s.ids.includes(slug) ? s.ids.filter((x) => x !== slug) : [...s.ids, slug].slice(-max) })),
        has: (slug) => get().ids.includes(slug),
        clear: () => set({ ids: [] }),
      }),
      { name },
    ),
  );

export const useWishlist = makeList("smiths-wishlist");
export const useCompare = makeList("smiths-compare", 4);

/** Avoids hydration mismatch for persisted stores. */
import { useEffect, useState } from "react";
export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}
