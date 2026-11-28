import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brandOf, categoryHref, categoryPath, getProduct, related, toCard } from "@/lib/catalog";
import { readDB } from "@/lib/db";
import { Crumbs } from "@/components/ui";
import { ProductGallery } from "@/components/shop/ProductGallery";
import { BuyBox } from "@/components/shop/BuyBox";
import { ProductGrid } from "@/components/shop/ProductCard";

type Props = { params: Promise<{ slug: string }> };

const plain = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&#?\w+;/g, " ").replace(/\s+/g, " ").trim();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  const d = plain(p.short || p.description).slice(0, 160);
  return { title: p.name, description: d, openGraph: { images: p.images[0] ? [p.images[0].src] : [] }, alternates: { canonical: "/product/" + p.slug } };
}

export default async function ProductPage({ params }: Props) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const db = readDB();
  const brand = brandOf(p);
  const brandSlug = p.brand;
  const trail = p.primaryCategory ? categoryPath(p.primaryCategory) : [];
  const groups = Object.entries(
    p.specs.reduce<Record<string, { name: string; value: string }[]>>((acc, s) => {
      (acc[s.group] ||= []).push(s);
      return acc;
    }, {}),
  );
  const glance = ["Machine Type", "Group", "Boiler Size", "Power", "Burrs", "Hopper", "Grinding Capacity"]
    .map((n) => p.specs.find((s) => s.name === n))
    .filter(Boolean)
    .slice(0, 4) as { name: string; value: string }[];
  const isBean = p.categories.includes("coffee-beans");
  const canCompare = p.categories.includes("coffee-machines") || p.categories.includes("coffee-grinders");
  const rel = related(p).map(toCard);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    image: p.images.map((i) => i.src),
    brand: brand ? { "@type": "Brand", name: brand } : undefined,
    description: plain(p.short || p.description).slice(0, 500),
    offers:
      p.pricingMode === "priced" && p.price
        ? { "@type": "Offer", priceCurrency: "BDT", price: p.price, availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" }
        : undefined,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="wrap pt-8">
        <Crumbs items={[{ name: "Shop", href: "/shop" }, ...trail.map((c) => ({ name: c.name, href: categoryHref(c.slug) })), { name: p.name }]} />
      </div>

      <section className="wrap grid gap-10 pt-8 pb-20 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7">
          <ProductGallery images={p.images} name={p.name} badge={p.badge} />
        </div>
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            {brandSlug && db.brands.find((b) => b.slug === brandSlug)?.logo && (
              <Link href={"/brand/" + brandSlug} className="isolate mb-4 inline-block bg-paper" aria-label={`More from ${brand}`}>
                <img src={db.brands.find((b) => b.slug === brandSlug)!.logo!} alt="" className="max-h-10 max-w-[160px] object-contain mix-blend-multiply" />
              </Link>
            )}
            {brand && (
              <p className="eyebrow text-blue">
                {brandSlug ? (
                  <Link href={"/brand/" + brandSlug} className="link">
                    {brand}
                  </Link>
                ) : (
                  brand
                )}
              </p>
            )}
            <h1 className="display mt-3 text-[clamp(36px,4vw,60px)] leading-[0.95]" data-enter>
              {p.name}
            </h1>

            {glance.length > 0 && (
              <dl className="mt-6 grid grid-cols-2 gap-px bg-line">
                {glance.map((g) => (
                  <div key={g.name} className="bg-paper p-3">
                    <dt className="eyebrow text-ink-3">{g.name}</dt>
                    <dd className="mt-1 text-[15px] font-medium">{g.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {isBean && p.notes.length > 0 ? (
              <dl className="mt-6 space-y-2 text-[14.5px]">
                {p.notes.map((n) => (
                  <div key={n.label} className="grid grid-cols-[110px_1fr] gap-3 border-b border-line pb-2">
                    <dt className="eyebrow pt-1 text-ink-3">{n.label}</dt>
                    <dd>{n.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              p.short && <div className="prose-smiths mt-6 line-clamp-[8]" dangerouslySetInnerHTML={{ __html: p.short }} />
            )}

            <div className="mt-8">
              <BuyBox
                whatsapp={db.settings.whatsappNumber}
                canCompare={canCompare}
                p={{ id: p.id, slug: p.slug, name: p.name, pricingMode: p.pricingMode, price: p.price, regularPrice: p.regularPrice, variants: p.variants, inStock: p.inStock, image: p.images[0]?.thumb ?? null }}
              />
            </div>

            <ul className="mt-8 grid gap-3 text-[13px] text-ink-2 sm:grid-cols-2">
              {(p.pricingMode === "priced"
                ? ["Cash on delivery, nationwide", `Flat ৳${db.settings.shippingFlatRate} delivery`, "Roasted to order in Dhaka", "Returns on unopened bags"]
                : ["Delivered, installed and dialled in", "Local warranty and genuine parts", "Barista training for your team", "AMC / PMC service contracts"]
              ).map((t) => (
                <li key={t} className="flex gap-2">
                  <span className="mt-[8px] h-[5px] w-[5px] shrink-0 bg-blue" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* flavour profile for beans */}
      {p.flavour && (
        <section className="on-dark bg-espresso py-20" aria-labelledby="flavour-title">
          <div className="wrap grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow text-sky">Cupping notes</p>
              <h2 id="flavour-title" className="display h-lg mt-3">
                Flavour <em>profile</em>
              </h2>
              {p.roast && <p className="mt-6 text-paper/75">Roast · {p.roast}</p>}
              {p.bodyNote && <p className="mt-1 text-paper/75">Body · {p.bodyNote}</p>}
            </div>
            <dl className="space-y-5 lg:col-span-7 lg:col-start-6">
              {Object.entries(p.flavour).map(([k, v]) => (
                <div key={k}>
                  <div className="flex justify-between">
                    <dt className="eyebrow">{k}</dt>
                    <dd className="font-mono text-[12px]">{v} / 5</dd>
                  </div>
                  <div className="mt-2 grid grid-cols-5 gap-1" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span key={n} className={`h-2 ${n <= (v ?? 0) ? "bg-crema" : "bg-paper/15"}`} />
                    ))}
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {/* details + specs */}
      {(p.description || groups.length > 0) && (
        <section className="border-t border-line py-20" aria-labelledby="details-title">
          <div className="wrap grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="eyebrow text-blue">Product details</p>
              <h2 id="details-title" className="display h-md mt-3">
                About the {p.name.split(" ").slice(0, 3).join(" ")}
              </h2>
              {p.description ? (
                <div className="prose-smiths mt-8 max-w-[68ch]" dangerouslySetInnerHTML={{ __html: p.description }} />
              ) : (
                <div className="prose-smiths mt-8 max-w-[68ch]" dangerouslySetInnerHTML={{ __html: p.short }} />
              )}
            </div>
            {groups.length > 0 && (
              <div className="lg:col-span-5">
                <p className="eyebrow text-ink-3">Technical specifications</p>
                <div className="mt-4 border-t border-ink">
                  {groups.map(([g, rows], gi) => (
                    <details key={g} open={gi === 0} className="group border-b border-line">
                      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between">
                        <span className="text-[15px] font-medium">{g}</span>
                        <span className="flex items-center gap-3 font-mono text-[11px] text-ink-3">
                          {rows.length} details <span className="transition-transform group-open:rotate-45">+</span>
                        </span>
                      </summary>
                      <dl className="pb-4">
                        {rows.map((r) => (
                          <div key={r.name} className="grid grid-cols-2 gap-4 py-2 text-[14px]">
                            <dt className="text-ink-2">{r.name}</dt>
                            <dd>{r.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </details>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {rel.length > 0 && (
        <section className="border-t border-line bg-paper-2 py-20" aria-labelledby="rel-title">
          <div className="wrap">
            <div className="mb-10 flex items-end justify-between gap-4">
              <h2 id="rel-title" className="display h-md">
                You may also <em>consider</em>
              </h2>
              {p.primaryCategory && (
                <Link href={categoryHref(p.primaryCategory)} className="link text-[13.5px] font-medium">
                  View all →
                </Link>
              )}
            </div>
            <ProductGrid items={rel} />
          </div>
        </section>
      )}
    </>
  );
}
