"use client";

import Link from "next/link";
import { useState } from "react";
import type { Variant } from "@/lib/types";
import { taka } from "@/lib/format";
import { useCart } from "@/lib/store";

/** Coffee-shop style bean card: tasting notes up front, size picker and add in place. */
export function BeanCard({
  p,
}: {
  p: { id: number; slug: string; name: string; image: string | null; origin: string | null; notes: string | null; variants: Variant[]; kind: string };
}) {
  const available = p.variants.filter((v) => v.inStock);
  const [vid, setVid] = useState(available[0]?.id ?? p.variants[0]?.id);
  const v = p.variants.find((x) => x.id === vid);
  const add = useCart((s) => s.add);
  return (
    <article className="pcard flex flex-col">
      <Link href={"/product/" + p.slug} className="frame block" aria-label={p.name}>
        {p.image && <img src={p.image} alt={p.name} loading="lazy" className="!object-cover !p-0" />}
      </Link>
      <div className="flex flex-1 flex-col border-x border-b border-line bg-paper p-5">
        <p className="eyebrow text-ink-3">{p.kind}</p>
        <h3 className="display mt-2 text-[32px] leading-none">
          <Link href={"/product/" + p.slug} className="hover:text-blue">
            {p.name}
          </Link>
        </h3>
        {p.notes && <p className="mt-3 text-[14px] text-ink-2">{p.notes}</p>}
        {p.origin && <p className="mt-2 font-mono text-[11.5px] text-ink-3 uppercase">Origin · {p.origin}</p>}
        <div className="mt-auto pt-5">
          <div className="flex gap-1.5" role="radiogroup" aria-label={`${p.name} size`}>
            {p.variants.map((x) => (
              <button
                key={x.id}
                role="radio"
                aria-checked={x.id === vid}
                disabled={!x.inStock}
                onClick={() => setVid(x.id)}
                className={`chip min-h-9 flex-1 justify-center px-2 font-mono text-[11.5px] disabled:line-through disabled:opacity-40 ${x.id === vid ? "is-on" : ""}`}
              >
                {x.label}
              </button>
            ))}
          </div>
          <button
            className="btn btn-block mt-3"
            disabled={!v || !v.inStock || !v.price}
            onClick={() => v?.price && add({ productId: p.id, variantId: v.id, slug: p.slug, name: p.name, variant: v.label, price: v.price, image: p.image })}
          >
            {v?.inStock && v.price ? `Add to bag · ${taka(v.price)}` : "Sold out"}
          </button>
        </div>
      </div>
    </article>
  );
}
