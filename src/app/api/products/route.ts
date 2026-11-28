import { NextResponse } from "next/server";
import { getProduct, toCard } from "@/lib/catalog";

/** Cards (and spec rows with ?full=1) for client-side lists: wishlist and compare. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const slugs = (url.searchParams.get("slugs") ?? "").split(",").filter(Boolean).slice(0, 200);
  const full = url.searchParams.get("full") === "1";
  const items = slugs
    .map((s) => getProduct(s))
    .filter((p) => p !== null)
    .map((p) => (full ? { ...toCard(p), specs: p.specs, categories: p.categories } : toCard(p)));
  return NextResponse.json(items);
}
