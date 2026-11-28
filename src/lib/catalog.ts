import "server-only";
import { readDB } from "./db";
import type { Category, Product } from "./types";

export const published = () => readDB().products.filter((p) => p.status === "publish");

export function getProduct(slug: string) {
  return readDB().products.find((p) => p.slug === slug && p.status === "publish") ?? null;
}

export function getCategory(slug: string) {
  return readDB().categories.find((c) => c.slug === slug) ?? null;
}

export function childCategories(slug: string | null) {
  return readDB().categories.filter((c) => c.parent === slug);
}

export function categoryPath(slug: string): Category[] {
  const db = readDB();
  const out: Category[] = [];
  let cur = db.categories.find((c) => c.slug === slug);
  while (cur) {
    out.unshift(cur);
    cur = cur.parent ? db.categories.find((c) => c.slug === cur!.parent) : undefined;
  }
  return out;
}

export const categoryHref = (slug: string) => "/product-category/" + categoryPath(slug).map((c) => c.slug).join("/");

export function countIn(slug: string) {
  return published().filter((p) => p.categories.includes(slug)).length;
}

export function brandOf(p: Product) {
  if (!p.brand) return p.categories.includes("coffee-beans") ? "Smith’s Roastery" : null;
  return readDB().brands.find((b) => b.slug === p.brand)?.name ?? null;
}

export type Filters = { q?: string; brand?: string; segment?: string; stock?: string; price?: string; sort?: string; page?: string };

export function queryProducts(base: Product[], f: Filters, pageSize = 24) {
  let list = base;
  if (f.q) {
    const terms = f.q.toLowerCase().split(/\s+/).filter(Boolean);
    list = list.filter((p) => {
      const hay = (p.name + " " + (brandOf(p) ?? "") + " " + p.categories.join(" ")).toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }
  if (f.brand) list = list.filter((p) => p.brand === f.brand);
  if (f.segment) list = list.filter((p) => p.segments.includes(f.segment!));
  if (f.stock === "in") list = list.filter((p) => p.inStock);
  if (f.price === "priced") list = list.filter((p) => p.pricingMode === "priced");
  if (f.price === "quote") list = list.filter((p) => p.pricingMode === "quote");
  const sorted = [...list];
  switch (f.sort) {
    case "price-asc":
      sorted.sort((a, b) => (a.price ?? 1e12) - (b.price ?? 1e12));
      break;
    case "price-desc":
      sorted.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
      break;
    case "name":
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    default:
      sorted.sort((a, b) => Number(b.inStock) - Number(a.inStock) || Number(b.featured) - Number(a.featured) || b.id - a.id);
  }
  const page = Math.max(1, parseInt(f.page ?? "1", 10) || 1);
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  return { total: sorted.length, page, pages, items: sorted.slice((page - 1) * pageSize, page * pageSize) };
}

export function facets(list: Product[]) {
  const db = readDB();
  const brandCounts = new Map<string, number>();
  for (const p of list) if (p.brand) brandCounts.set(p.brand, (brandCounts.get(p.brand) ?? 0) + 1);
  const segCounts = new Map<string, number>();
  for (const p of list) for (const s of p.segments) segCounts.set(s, (segCounts.get(s) ?? 0) + 1);
  return {
    brands: db.brands.filter((b) => brandCounts.has(b.slug)).map((b) => ({ slug: b.slug, name: b.name, count: brandCounts.get(b.slug)! })),
    segments: db.segments.filter((s) => segCounts.has(s.slug)).map((s) => ({ slug: s.slug, name: s.name, count: segCounts.get(s.slug)! })),
    priced: list.filter((p) => p.pricingMode === "priced").length,
  };
}

export function related(p: Product, n = 4) {
  const key = p.primaryCategory;
  return published()
    .filter((x) => x.id !== p.id && key && x.categories.includes(key))
    .sort((a, b) => Number(b.inStock) - Number(a.inStock))
    .slice(0, n);
}

/** Card-sized product payload safe to send to client components. */
export function toCard(p: Product) {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brand: brandOf(p),
    badge: p.badge,
    pricingMode: p.pricingMode,
    price: p.price,
    regularPrice: p.regularPrice,
    hasVariants: p.variants.length > 0,
    inStock: p.inStock,
    image: p.images[0] ?? null,
    hover: p.images[1] ?? null,
    note: p.notes.find((n) => /taste|flavour/i.test(n.label))?.value ?? null,
  };
}
export type Card = ReturnType<typeof toCard>;
