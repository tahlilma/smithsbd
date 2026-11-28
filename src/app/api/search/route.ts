import { NextResponse } from "next/server";
import { brandOf, categoryHref, published, queryProducts } from "@/lib/catalog";
import { readDB } from "@/lib/db";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim().slice(0, 80) ?? "";
  if (!q) return NextResponse.json({ products: [], categories: [] });
  const { items } = queryProducts(published(), { q }, 8);
  const ql = q.toLowerCase();
  const categories = readDB()
    .categories.filter((c) => c.name.toLowerCase().includes(ql))
    .slice(0, 6)
    .map((c) => ({ name: c.name, href: categoryHref(c.slug) }));
  return NextResponse.json({
    products: items.map((p) => ({ slug: p.slug, name: p.name, brand: brandOf(p), price: p.price, pricingMode: p.pricingMode, image: p.images[0]?.thumb ?? null })),
    categories,
  });
}
