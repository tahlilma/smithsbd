import { readDB } from "@/lib/db";
import { brandOf, countIn, categoryHref, published } from "@/lib/catalog";
import { taka } from "@/lib/format";
import { Header, type MenuData } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { CartDrawer } from "@/components/site/CartDrawer";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { MobileToolbar } from "@/components/site/MobileToolbar";
import { SmoothScroll } from "@/components/site/SmoothScroll";
import { Analytics } from "@/components/site/Analytics";

// Content comes from the JSON store and is edited live in /admin, so render per request.
export const dynamic = "force-dynamic";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const db = readDB();
  // header order and short labels follow the original smithsbd.com menu
  const LABELS: Record<string, string> = {
    "coffee-machines": "Coffee Machines",
    "coffee-grinders": "Grinders",
    "coffee-beans": "Coffee Beans",
    "cafe-tools-accessories": "Café Tools",
    "sauces-syrups-powders": "Syrups & Sauces",
    "coffee-roasters": "Roasters",
  };
  const top = db.categories.filter((c) => !c.parent && c.showInMenu && countIn(c.slug) > 0);
  const live = published();
  const menu: MenuData = {
    categories: top
      .filter((c) => LABELS[c.slug])
      .map((c) => {
        const inCat = live.filter((p) => p.categories.includes(c.slug));
        const brandSlugs = [...new Set(inCat.map((p) => p.brand).filter(Boolean))] as string[];
        const featured = inCat
          .filter((p) => p.images[0])
          .sort((a, b) => Number(b.featured) - Number(a.featured) || Number(b.inStock) - Number(a.inStock))
          .slice(0, 2);
        return {
          key: c.slug,
          label: LABELS[c.slug],
          name: c.name,
          href: categoryHref(c.slug),
          count: inCat.length,
          banner: c.heroImage ?? c.image,
          children: db.categories
            .filter((x) => x.parent === c.slug && countIn(x.slug) > 0)
            .map((x) => ({ name: x.name, href: categoryHref(x.slug), count: countIn(x.slug) })),
          brands: db.brands
            .filter((b) => brandSlugs.includes(b.slug))
            .sort((a, b) => Number(!!b.logo) - Number(!!a.logo) || a.order - b.order)
            .map((b) => ({ name: b.name, href: "/brand/" + b.slug, logo: b.logo })),
          featured: featured.map((p) => ({
            name: p.name,
            href: "/product/" + p.slug,
            image: p.images[0]?.thumb ?? null,
            brand: brandOf(p),
            price: p.pricingMode === "priced" && p.price ? (p.variants.length ? "from " : "") + taka(p.price) : "Price on request",
          })),
        };
      }),
    segments: db.segments.map((s) => ({ name: s.name, href: "/product-category/coffee-machines?segment=" + s.slug, blurb: s.blurb })),
    courses: db.courses.filter((c) => c.active).map((c) => ({ name: c.title.replace("Barista Training — ", "Barista "), price: c.price })),
  };
  const s = db.settings;
  return (
    <>
      <SmoothScroll />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
        Skip to content
      </a>
      <Header menu={menu} topBar={s.topBar} phone={s.phone} phoneHref={s.phoneHref} />
      <main id="main">{children}</main>
      <Footer settings={s} categories={top.map((c) => ({ name: c.name, href: categoryHref(c.slug) }))} />
      <CartDrawer shipping={s.shippingFlatRate} />
      <WhatsAppButton number={s.whatsappNumber} message={s.whatsappMessage} />
      <MobileToolbar number={s.whatsappNumber} message={s.whatsappMessage} />
      <Analytics ga4={s.ga4} pixel={s.metaPixel} />
    </>
  );
}
