import Link from "next/link";
import { facets, queryProducts, toCard, type Filters } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { ProductGrid, EmptyState } from "./ProductCard";
import { SortSelect } from "./SortSelect";

/** Shared catalogue listing: facet sidebar, toolbar, grid, pagination. Filters live in the URL. */
export function Listing({ base, filters, path, showBrands = true }: { base: Product[]; filters: Filters; path: string; showBrands?: boolean }) {
  const res = queryProducts(base, filters);
  const f = facets(base);
  const href = (patch: Partial<Filters>) => {
    const q = new URLSearchParams();
    const merged = { ...filters, page: undefined, ...patch } as Record<string, string | undefined>;
    for (const [k, v] of Object.entries(merged)) if (v) q.set(k, v);
    const s = q.toString();
    return path + (s ? "?" + s : "");
  };
  const active = (["brand", "segment", "stock", "price", "q"] as const).filter((k) => filters[k]);

  return (
    <div className="grid gap-10 lg:grid-cols-[230px_1fr] lg:gap-14">
      <aside aria-label="Filters" className="lg:sticky lg:top-28 lg:self-start">
        <details className="group lg:open" open>
          <summary className="eyebrow mb-4 flex cursor-pointer list-none items-center justify-between text-ink-3 lg:pointer-events-none">
            Filter <span className="lg:hidden">+</span>
          </summary>
          <div className="space-y-8">
            {showBrands && f.brands.length > 1 && (
              <FacetGroup title="Brand">
                {f.brands.map((b) => (
                  <FacetLink key={b.slug} href={href({ brand: filters.brand === b.slug ? undefined : b.slug })} on={filters.brand === b.slug} label={b.name} count={b.count} />
                ))}
              </FacetGroup>
            )}
            {f.segments.length > 0 && (
              <FacetGroup title="Built for">
                {f.segments.map((s) => (
                  <FacetLink key={s.slug} href={href({ segment: filters.segment === s.slug ? undefined : s.slug })} on={filters.segment === s.slug} label={s.name} count={s.count} />
                ))}
              </FacetGroup>
            )}
            <FacetGroup title="Buying">
              {f.priced > 0 && f.priced < base.length && (
                <>
                  <FacetLink href={href({ price: filters.price === "priced" ? undefined : "priced" })} on={filters.price === "priced"} label="Buy online" count={f.priced} />
                  <FacetLink href={href({ price: filters.price === "quote" ? undefined : "quote" })} on={filters.price === "quote"} label="Price on request" count={base.length - f.priced} />
                </>
              )}
              <FacetLink href={href({ stock: filters.stock === "in" ? undefined : "in" })} on={filters.stock === "in"} label="In stock only" />
            </FacetGroup>
          </div>
        </details>
      </aside>

      <div>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
          <p className="font-mono text-[12px] text-ink-2" aria-live="polite">
            {res.total} {res.total === 1 ? "product" : "products"}
            {filters.q && <> for “{filters.q}”</>}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {active.map((k) => (
              <Link key={k} href={href({ [k]: undefined })} className="chip min-h-8 text-[12px]">
                {k === "brand" ? f.brands.find((b) => b.slug === filters.brand)?.name : k === "segment" ? f.segments.find((s) => s.slug === filters.segment)?.name : k === "stock" ? "In stock" : k === "price" ? (filters.price === "priced" ? "Buy online" : "On request") : `“${filters.q}”`} ×
              </Link>
            ))}
            <SortSelect value={filters.sort ?? ""} />
          </div>
        </div>

        {res.items.length ? (
          <ProductGrid items={res.items.map(toCard)} cols={3} />
        ) : (
          <EmptyState title="Nothing matches those filters." body="Try removing a filter — or tell us what you need and we’ll source it from our brand partners.">
            <Link href={path} className="btn btn-ghost">
              Clear filters
            </Link>
            <Link href="/contact" className="btn">
              Ask our team
            </Link>
          </EmptyState>
        )}

        {res.pages > 1 && (
          <nav aria-label="Pagination" className="mt-16 flex items-center justify-center gap-1">
            {Array.from({ length: res.pages }, (_, i) => i + 1).map((n) => (
              <Link key={n} href={href({ page: n === 1 ? undefined : String(n) })} aria-current={n === res.page ? "page" : undefined} className={`chip h-11 w-11 justify-center p-0 font-mono ${n === res.page ? "is-on" : ""}`}>
                {n}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}

function FacetGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 text-[13px] font-medium">{title}</legend>
      <ul className="space-y-0.5">{children}</ul>
    </fieldset>
  );
}

function FacetLink({ href, on, label, count }: { href: string; on: boolean; label: string; count?: number }) {
  return (
    <li>
      <Link href={href} scroll={false} className="group flex min-h-9 items-center gap-3 text-[13.5px]" aria-current={on ? "true" : undefined}>
        <span className={`h-3.5 w-3.5 shrink-0 border transition-colors ${on ? "border-blue bg-blue" : "border-ink/30 group-hover:border-ink"}`} aria-hidden="true" />
        <span className={on ? "text-ink" : "text-ink-2 group-hover:text-ink"}>{label}</span>
        {count != null && <span className="ml-auto font-mono text-[11px] text-ink-3">{count}</span>}
      </Link>
    </li>
  );
}
