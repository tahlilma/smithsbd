"use client";

import Link from "next/link";
import { useState } from "react";
import type { Card } from "@/lib/catalog";
import { ProductGrid } from "@/components/shop/ProductCard";

export type BrandRow = { slug: string; name: string; logo: string | null; country: string; kind: string; href: string; total: number; items: Card[] };

/** Brand-led product rows, like the original home page's "Astoria / Faema / Cime / Gaggia Coffee Machines" rows. */
export function BrandRows({ rows }: { rows: BrandRow[] }) {
  const [i, setI] = useState(0);
  const r = rows[i];
  return (
    <>
      <div className="grid grid-cols-3 gap-px border border-line bg-line sm:grid-cols-6" role="tablist" aria-label="Brands">
        {rows.map((x, n) => (
          <button
            key={x.slug}
            role="tab"
            aria-selected={n === i}
            onClick={() => setI(n)}
            className={`group relative flex h-[88px] flex-col items-center justify-center gap-1.5 px-3 transition-colors ${n === i ? "bg-white" : "bg-paper-2 hover:bg-white"}`}
          >
            {x.logo ? (
              <img src={x.logo} alt={x.name} className={`max-h-8 max-w-[96px] object-contain mix-blend-multiply transition-opacity ${n === i ? "" : "opacity-60 group-hover:opacity-100"}`} />
            ) : (
              <span className={`display text-[22px] leading-none ${n === i ? "" : "text-ink-2 group-hover:text-ink"}`}>{x.name}</span>
            )}
            <span className="text-[11px] text-ink-3">{x.total} {x.total === 1 ? "model" : "models"}</span>
            {n === i && <span className="absolute inset-x-0 bottom-0 h-[2px] bg-blue" aria-hidden="true" />}
          </button>
        ))}
      </div>
      <div role="tabpanel" key={r.slug} className="mt-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h3 className="display text-[clamp(2rem,3.6vw,3.4rem)]">
            {r.name} <em>{r.kind}</em>
          </h3>
          <Link href={r.href} className="link text-[13.5px] font-medium">
            All {r.total} from {r.name} →
          </Link>
        </div>
        <ProductGrid items={r.items} />
      </div>
    </>
  );
}
