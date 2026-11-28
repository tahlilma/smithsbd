import type { Metadata } from "next";
import { categoryHref, countIn, published, type Filters } from "@/lib/catalog";
import { readDB } from "@/lib/db";
import { CategoryHero } from "@/components/shop/CategoryHero";
import { Listing } from "@/components/shop/Listing";

export const metadata: Metadata = { title: "Shop", description: "Espresso machines, grinders, roasters, coffee beans, syrups and café tools from 30 brands — Smith’s, Bangladesh." };

export default async function ShopPage({ searchParams }: { searchParams: Promise<Filters> }) {
  const filters = await searchParams;
  const db = readDB();
  const chips = db.categories
    .filter((c) => !c.parent && countIn(c.slug) > 0)
    .map((c) => ({ name: c.name, href: categoryHref(c.slug), count: countIn(c.slug) }));
  return (
    <>
      <CategoryHero
        title={filters.q ? `Results for “${filters.q}”` : "The full range"}
        description="Commercial and home espresso machines, grinders, roasters, fresh beans, syrups and café tools. Equipment is priced on request because import costs move with the taka — ask and we reply within one working day."
        crumbs={[{ name: "Shop" }]}
        eyebrow="Shop"
        chips={chips}
      />
      <div className="wrap py-14">
        <Listing base={published()} filters={filters} path="/shop" />
      </div>
    </>
  );
}
