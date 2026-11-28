"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Card } from "@/lib/catalog";
import type { Spec } from "@/lib/types";
import { useCompare, useHydrated, useWishlist } from "@/lib/store";
import { ProductGrid, EmptyState } from "./ProductCard";
import { taka } from "@/lib/format";

function useProducts<T>(ids: string[], full = false) {
  const [items, setItems] = useState<T[] | null>(null);
  const key = ids.join(",");
  useEffect(() => {
    if (!key) {
      setItems([]);
      return;
    }
    fetch(`/api/products?slugs=${encodeURIComponent(key)}${full ? "&full=1" : ""}`)
      .then((r) => r.json())
      .then(setItems)
      .catch(() => setItems([]));
  }, [key, full]);
  return items;
}

export function WishlistView() {
  const hydrated = useHydrated();
  const ids = useWishlist((s) => s.ids);
  const items = useProducts<Card>(hydrated ? ids : []);
  if (!hydrated || items === null) return <div className="h-64" />;
  if (!items.length)
    return (
      <EmptyState title="Your wishlist is empty." body="Tap the heart on any product to save it here — handy for sharing a shortlist with your business partner.">
        <Link href="/shop" className="btn">
          Browse the shop
        </Link>
      </EmptyState>
    );
  return <ProductGrid items={items} />;
}

type CompareItem = Card & { specs: Spec[]; categories: string[] };

export function CompareView() {
  const hydrated = useHydrated();
  const ids = useCompare((s) => s.ids);
  const toggle = useCompare((s) => s.toggle);
  const items = useProducts<CompareItem>(hydrated ? ids : [], true);
  if (!hydrated || items === null) return <div className="h-64" />;
  if (!items.length)
    return (
      <EmptyState title="Nothing to compare yet." body="Add up to four machines or grinders with “Compare” on their product pages.">
        <Link href="/product-category/coffee-machines" className="btn">
          Shop machines
        </Link>
      </EmptyState>
    );
  const rows = [...new Set(items.flatMap((i) => i.specs.map((s) => s.name)))];
  return (
    <div className="no-bar overflow-x-auto" data-lenis-prevent>
      <table className="w-full min-w-[720px] border-collapse text-[14px]">
        <thead>
          <tr>
            <th className="w-48" />
            {items.map((p) => (
              <th key={p.slug} className="p-3 text-left align-top font-normal">
                <Link href={"/product/" + p.slug} className="block aspect-square bg-white">
                  {p.image && <img src={p.image.thumb} alt="" className="h-full w-full object-contain p-4" />}
                </Link>
                <p className="eyebrow mt-3 text-ink-3">{p.brand}</p>
                <Link href={"/product/" + p.slug} className="mt-1 block text-[15px] font-medium hover:text-blue">
                  {p.name}
                </Link>
                <p className="mt-1 font-mono text-[12.5px]">{p.pricingMode === "priced" && p.price ? taka(p.price) : "Price on request"}</p>
                <button className="link mt-2 text-[12px] text-ink-3" onClick={() => toggle(p.slug)}>
                  Remove
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r} className="border-t border-line">
              <th scope="row" className="eyebrow py-3 pr-4 text-left align-top font-medium text-ink-3">
                {r}
              </th>
              {items.map((p) => (
                <td key={p.slug} className="p-3 align-top">
                  {p.specs.find((s) => s.name === r)?.value ?? <span className="text-ink-3">—</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p className="mt-6 text-ink-2">These products don’t have structured specifications yet — see each product page for details.</p>}
    </div>
  );
}
