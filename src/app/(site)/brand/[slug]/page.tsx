import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readDB } from "@/lib/db";
import { published, type Filters } from "@/lib/catalog";
import { CategoryHero } from "@/components/shop/CategoryHero";
import { Listing } from "@/components/shop/Listing";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Filters> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const b = readDB().brands.find((x) => x.slug === slug);
  return b ? { title: `${b.name} in Bangladesh`, description: b.story.slice(0, 160) } : {};
}

export default async function BrandPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const filters = await searchParams;
  const db = readDB();
  const b = db.brands.find((x) => x.slug === slug);
  if (!b) notFound();
  const base = published().filter((p) => p.brand === b.slug);
  return (
    <>
      <CategoryHero
        title={b.name}
        eyebrow={`${b.official ? "Official distributor · " : ""}${b.country}`}
        description={b.story || `${b.name} equipment, imported, installed and serviced in Bangladesh by Smith’s.`}
        image={b.banner}
        logo={b.logo}
        crumbs={[{ name: "Shop", href: "/shop" }, { name: "Brands" }, { name: b.name }]}
      />
      <div className="wrap py-14">
        <Listing base={base} filters={filters} path={"/brand/" + b.slug} showBrands={false} />
      </div>
    </>
  );
}
