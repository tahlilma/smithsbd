"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { Card } from "@/lib/catalog";
import { ProductGrid } from "@/components/shop/ProductCard";
import { MakerLogo } from "@/components/MakerLogo";

export type ShelfTab = { key: string; label: string; logo?: string | null; sub: string; href: string; more: string; items: Card[] };

/** Tabbed product shelf: one row of four at a time, switched by maker or by kind. */
export function Shelf({ tabs, label }: { tabs: ShelfTab[]; label: string }) {
  const [i, setI] = useState(0);
  const id = useId();
  const t = tabs[i];
  return (
    <>
      <div className="no-bar -mx-[var(--gutter)] overflow-x-auto px-[var(--gutter)]">
        <div className="flex min-w-max border-b border-line" role="tablist" aria-label={label}>
          {tabs.map((x, n) => (
            <button
              key={x.key}
              id={`${id}-t${n}`}
              role="tab"
              aria-selected={n === i}
              aria-controls={`${id}-p`}
              onClick={() => setI(n)}
              className={`group relative flex h-16 flex-col justify-center pr-9 text-left transition-colors ${n === i ? "text-ink" : "text-ink-3 hover:text-ink"}`}
            >
              {x.logo ? (
                <span className={`flex h-8 items-center transition-opacity duration-300 ${n === i ? "" : "opacity-35 group-hover:opacity-75"}`}>
                  <MakerLogo src={x.logo} alt={x.label} h={18} max={112} tone="ink" />
                </span>
              ) : (
                <span className="text-[17px] leading-none font-semibold tracking-tight">{x.label}</span>
              )}
              <span className="mt-1.5 text-[11.5px] text-ink-3">{x.sub}</span>
              <span className={`absolute bottom-[-1px] left-0 h-[2px] bg-blue transition-all duration-500 ease-[var(--ease-out-expo)] ${n === i ? "right-9" : "right-full"}`} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
      <div role="tabpanel" id={`${id}-p`} aria-labelledby={`${id}-t${i}`} key={t.key} className="mt-10 animate-[rise_.8s_var(--ease-out-expo)_both]">
        <ProductGrid items={t.items} />
        <div className="mt-10 flex justify-end">
          <Link href={t.href} className="link text-[13.5px] font-semibold text-blue">
            {t.more} →
          </Link>
        </div>
      </div>
    </>
  );
}
