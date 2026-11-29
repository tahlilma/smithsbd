"use client";

import Link from "next/link";
import type { Card } from "@/lib/catalog";
import { taka } from "@/lib/format";
import { useCart, useHydrated, useWishlist } from "@/lib/store";
import { Icon } from "@/components/Icon";

export function ProductCard({ p, priority = false }: { p: Card; priority?: boolean }) {
  const hydrated = useHydrated();
  const wished = useWishlist((s) => s.ids.includes(p.slug));
  const toggle = useWishlist((s) => s.toggle);
  const add = useCart((s) => s.add);
  const href = "/product/" + p.slug;
  const quickAdd = p.pricingMode === "priced" && !p.hasVariants && p.inStock && p.price;

  return (
    <article className="pcard group">
      <Link href={href} className="frame block" aria-label={p.name}>
        {p.image && (
          <img
            src={p.image.thumb}
            srcSet={p.image.srcset}
            sizes="(min-width:1024px) 25vw, 50vw"
            alt={p.image.alt}
            loading={priority ? "eager" : "lazy"}
            className={p.inStock ? "" : "oos"}
          />
        )}
        {p.hover && <img src={p.hover.thumb} srcSet={p.hover.srcset} sizes="(min-width:1024px) 25vw, 50vw" alt="" loading="lazy" className="alt" />}
        <span className="absolute top-3 left-3 flex gap-1.5">
          {p.badge && <span className="badge">{p.badge}</span>}
          {!p.inStock && <span className="badge badge-muted">Sold out</span>}
          {p.regularPrice && p.price && p.regularPrice > p.price && <span className="badge badge-blue">Sale</span>}
        </span>
      </Link>
      <button
        onClick={() => toggle(p.slug)}
        className={`absolute top-2 right-2 flex h-10 w-10 items-center justify-center transition-colors ${hydrated && wished ? "text-blue" : "text-ink/50 hover:text-ink"}`}
        aria-label={hydrated && wished ? `Remove ${p.name} from wishlist` : `Add ${p.name} to wishlist`}
        aria-pressed={hydrated && wished}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill={hydrated && wished ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M12 20s-7.5-4.6-7.5-10.2C4.5 6.8 6.7 5 9 5c1.4 0 2.4.7 3 1.6C12.6 5.7 13.6 5 15 5c2.3 0 4.5 1.8 4.5 4.8C19.5 15.4 12 20 12 20z" />
        </svg>
      </button>
      <div className="flex flex-1 flex-col pt-4">
        {p.brand && <p className="eyebrow text-ink-3">{p.brand}</p>}
        <h3 className="mt-1.5 text-[15px] leading-snug font-medium">
          <Link href={href} className="hover:text-blue">
            {p.name}
          </Link>
        </h3>
        {p.note && <p className="mt-1 line-clamp-1 text-[13px] text-ink-2">{p.note}</p>}
        {/* two-up on phones: price and action stack instead of squeezing onto one line */}
        <div className="mt-auto flex flex-col items-start gap-1.5 pt-3 sm:flex-row sm:items-end sm:justify-between sm:gap-3">
          <p className="font-mono text-[13px] whitespace-nowrap">
            {p.pricingMode === "priced" && p.price ? (
              <>
                {p.hasVariants && <span className="text-ink-3">from </span>}
                {taka(p.price)}
                {p.regularPrice && p.regularPrice > p.price && <s className="ml-2 text-ink-3">{taka(p.regularPrice)}</s>}
              </>
            ) : (
              <span className="text-ink-2">Price on request</span>
            )}
          </p>
          {quickAdd ? (
            <button
              className="link -my-2 py-2 text-[12.5px] font-medium whitespace-nowrap text-blue"
              onClick={() => add({ productId: p.id, variantId: null, slug: p.slug, name: p.name, variant: null, price: p.price!, image: p.image?.thumb ?? null })}
            >
              Add to bag
            </button>
          ) : (
            <Link href={href} className="link text-[12.5px] font-medium whitespace-nowrap text-blue" tabIndex={-1}>
              {p.pricingMode === "priced" ? "Choose size" : "Get a quote"}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ items, cols = 4 }: { items: Card[]; cols?: 3 | 4 }) {
  return (
    <div className={`grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 ${cols === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {items.map((p, i) => (
        <ProductCard key={p.id} p={p} priority={i < 4} />
      ))}
    </div>
  );
}

export function EmptyState({ title, body, children }: { title: string; body: string; children?: React.ReactNode }) {
  return (
    <div className="border border-line px-6 py-16 text-center">
      <Icon name="search" size={28} className="mx-auto text-ink-3" />
      <p className="display mt-4 text-[34px] leading-none">{title}</p>
      <p className="mx-auto mt-3 max-w-md text-ink-2">{body}</p>
      {children && <div className="mt-6 flex justify-center gap-3">{children}</div>}
    </div>
  );
}
