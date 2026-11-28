import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categoryHref, categoryPath, childCategories, countIn, getCategory, published, type Filters } from "@/lib/catalog";
import { readDB } from "@/lib/db";
import { CategoryHero } from "@/components/shop/CategoryHero";
import { Listing } from "@/components/shop/Listing";

type Props = { params: Promise<{ slug: string[] }>; searchParams: Promise<Filters> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = getCategory(slug.at(-1)!);
  if (!c) return {};
  return { title: c.name, description: c.description.slice(0, 160) || `${c.name} from Smith’s, Bangladesh.`, alternates: { canonical: categoryHref(c.slug) } };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const filters = await searchParams;
  const cat = getCategory(slug.at(-1)!);
  if (!cat) notFound();
  const trail = categoryPath(cat.slug);
  const parent = cat.parent ? getCategory(cat.parent) : null;
  // chips: children of this category, or siblings when it is a leaf
  const chipSource = childCategories(cat.slug).length ? childCategories(cat.slug) : parent ? childCategories(parent.slug) : [];
  const chips = chipSource
    .filter((c) => countIn(c.slug) > 0)
    .map((c) => {
      // brand sub-categories show the brand’s logo, as the original site’s brand filter did
      const brandSlug = published().find((p) => p.categories.includes(c.slug) && p.brand)?.brand;
      const allSame = brandSlug && published().filter((p) => p.categories.includes(c.slug)).every((p) => p.brand === brandSlug);
      const logo = allSame ? (readDB().brands.find((b) => b.slug === brandSlug)?.logo ?? null) : null;
      return { name: c.name, href: categoryHref(c.slug), count: countIn(c.slug), on: c.slug === cat.slug, logo };
    });
  const base = published().filter((p) => p.categories.includes(cat.slug));
  const ownBrand = base.length && base.every((p) => p.brand && p.brand === base[0].brand) ? readDB().brands.find((b) => b.slug === base[0].brand) : null;
  const path = categoryHref(cat.slug);

  return (
    <>
      <CategoryHero
        title={cat.name}
        description={cat.description}
        image={cat.heroImage ?? ownBrand?.banner ?? null}
        logo={ownBrand?.logo}
        eyebrow={parent ? parent.name : "Shop"}
        crumbs={[{ name: "Shop", href: "/shop" }, ...trail.map((c, i) => ({ name: c.name, href: i < trail.length - 1 ? categoryHref(c.slug) : undefined }))]}
        chips={chips}
      />
      <div className="wrap py-14">
        <Listing base={base} filters={filters} path={path} showBrands={!cat.parent || childCategories(cat.slug).length === 0 ? true : false} />
      </div>
    </>
  );
}
