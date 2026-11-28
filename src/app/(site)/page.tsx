import Link from "next/link";
import { readDB } from "@/lib/db";
import { categoryHref, countIn, published, toCard } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { Story, type Chapter, type HeroBrand } from "@/components/home/Story";
import { BrandRows, type BrandRow } from "@/components/home/BrandRows";
import { BeanCard } from "@/components/home/BeanCard";
import { ProductGrid } from "@/components/shop/ProductCard";
import { Counter } from "@/components/Counter";
import { taka } from "@/lib/format";

const U = "https://smithsbd.com/wp-content/uploads/";

/** Section heading in the original site's style: small blue label, bold Poppins title, link on the right. */
function Head({ label, title, href, cta, id }: { label?: string; title: React.ReactNode; href?: string; cta?: string; id?: string }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
      <div>
        {label && <p className="eyebrow text-blue">{label}</p>}
        <h2 id={id} className="display mt-2 text-[clamp(2rem,3.6vw,3.4rem)]">
          {title}
        </h2>
      </div>
      {href && (
        <Link href={href} className="link text-[13.5px] font-semibold text-blue">
          {cta ?? "View all"} →
        </Link>
      )}
    </div>
  );
}

export default function Home() {
  const db = readDB();
  const all = published();
  const brandBy = (slug: string) => db.brands.find((b) => b.slug === slug);
  const names = (cat: string, n = 5) =>
    db.categories
      .filter((c) => c.parent === cat && countIn(c.slug) > 0)
      .slice(0, n)
      .map((c) => ({ name: c.name, href: categoryHref(c.slug) }));
  const best = (list: Product[], n = 4) =>
    [...list]
      .sort((a, b) => Number(b.featured) - Number(a.featured) || Number(b.inStock) - Number(a.inStock) || b.images.length - a.images.length)
      .slice(0, n)
      .map(toCard);

  const chapters: Chapter[] = [
    {
      n: "01",
      eyebrow: "Coffee machines",
      title: "Italian iron, *pulled in Dhaka.*",
      body: "Astoria, Faema, Victoria Arduino, Cime and Rocket for busy bars; Dr. Coffee and Jetinno for offices; Gaggia and ROK for home. Every one delivered, plumbed in and dialled by our technicians.",
      href: "/product-category/coffee-machines",
      cta: "Shop coffee machines",
      links: names("coffee-machines", 6),
      stat: `${countIn("coffee-machines")} machines · 12 brands`,
    },
    {
      n: "02",
      eyebrow: "Coffee grinders",
      title: "The grinder makes *the coffee.*",
      body: "Mazzer, Mahlkönig, Ceado, Fiorenzato and Victoria Arduino — on-demand dosing, stepless adjustment and burrs that hold their edge through thousands of shots.",
      href: "/product-category/coffee-grinders",
      cta: "Shop grinders",
      links: names("coffee-grinders", 6),
      stat: `${countIn("coffee-grinders")} grinders in range`,
    },
    {
      n: "03",
      eyebrow: "Coffee beans",
      title: "Roasted in Dhaka, *cupped daily.*",
      body: "100% premium Arabica from more than ten origins — including Bangladesh — roasted by the country’s original specialty roaster and shipped nationwide.",
      href: "/product-category/coffee-beans",
      cta: "Shop coffee beans",
      links: names("coffee-beans", 3),
      stat: `from ${taka(Math.min(...all.filter((p) => p.categories.includes("coffee-beans") && p.price).map((p) => p.price!)))} · 250 g`,
    },
    {
      n: "04",
      eyebrow: "Sauces, syrups & powders",
      title: "Flavour for *every menu.*",
      body: "Official distributor of DaVinci Gourmet syrups and real-fruit mixes, and Catcher Gourmet sauces and powders — stocked in bulk for café menus.",
      href: "/product-category/sauces-syrups-powders",
      cta: "Shop flavours",
      links: [...names("sauces-syrups-powders", 2), ...names("davinci-gourmet", 3)],
      stat: `${countIn("sauces-syrups-powders")} flavours`,
    },
  ];

  // the brand stage: each official-distributor brand, the 3D object that stands in for it, and the finish it wears
  const HERO: [string, HeroBrand["model"], string][] = [
    ["astoria", "machine", "#a3161f"],
    ["victoria-arduino", "machine", "#e9e3d7"],
    ["faema", "machine", "#17191d"],
    ["gaggia", "machine", "#c3c8cf"],
    ["mazzer", "grinder", "#17191d"],
    ["fiorenzato", "grinder", "#7d1c22"],
    ["davinci-gourmet", "bottles", "#0a4a94"],
  ];
  const firstSentence = (t: string) => (t.match(/^[^.!?]+[.!?]/)?.[0] ?? t).replace(/\s+/g, " ").trim();
  const heroBrands: HeroBrand[] = HERO.map(([slug, model, color]) => {
    const b = brandBy(slug);
    if (!b?.banner) return null;
    return {
      slug,
      name: b.name,
      href: "/brand/" + slug,
      logo: b.logo,
      banner: b.banner,
      country: b.country,
      line: firstSentence(b.story) || `${b.name} equipment, imported, installed and serviced in Bangladesh by Smith’s.`,
      count: all.filter((p) => p.brand === slug).length,
      model,
      color,
    };
  }).filter((x): x is HeroBrand => !!x);

  // every brand we carry, for the logo wall
  const wall = db.brands
    .map((b) => ({ ...b, count: all.filter((p) => p.brand === b.slug).length }))
    .filter((b) => b.count > 0)
    .sort((x, y) => Number(!!y.logo) - Number(!!x.logo) || y.count - x.count);

  // the original home page's brand rows: Astoria, Faema, Cime, Gaggia coffee machines (+ Victoria Arduino, Rocket)
  const rows: BrandRow[] = ["astoria", "faema", "cime", "gaggia", "victoria-arduino", "rocket"]
    .map((slug) => {
      const b = brandBy(slug);
      if (!b) return null;
      const list = all.filter((p) => p.brand === slug && p.categories.includes("coffee-machines"));
      return { slug, name: b.name, logo: b.logo, country: b.country, kind: "Coffee Machines", href: "/brand/" + slug, total: list.length, items: best(list) };
    })
    .filter((r): r is BrandRow => !!r && r.items.length > 0);

  const tiles = ["coffee-machines", "coffee-grinders", "sauces-syrups-powders", "cafe-tools-accessories"].map((s) => db.categories.find((c) => c.slug === s)!).filter(Boolean);
  const grinders = best(all.filter((p) => p.categories.includes("coffee-grinders")));
  const tools = best(all.filter((p) => p.categories.includes("coffee-accessories") || p.categories.includes("blenders")));

  const beans = all
    .filter((p) => p.categories.includes("coffee-beans") && p.inStock && p.variants.length)
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, 4)
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      image: p.images[0]?.src ?? null,
      origin: p.notes.find((n) => n.label === "Origin" || n.label === "Region")?.value ?? null,
      notes: p.notes.find((n) => /taste|flavour/i.test(n.label))?.value ?? null,
      variants: p.variants,
      kind: p.categories.includes("coffee-blends") ? "House blend" : "Single origin",
    }));

  return (
    <>
      <Story chapters={chapters} brands={heroBrands} />

      {/* 1 · Every brand we carry */}
      <section className="py-20" aria-labelledby="brands-title">
        <div className="wrap">
          <Head id="brands-title" label="Official distributor" title={<>{wall.length} brands, <em>one warranty desk.</em></>} href="/shop" cta="Shop the full range" />
          <ul className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
            {wall.map((b) => (
              <li key={b.slug}>
                <Link href={"/brand/" + b.slug} className="group flex h-36 flex-col items-center justify-center gap-3 bg-white px-5 transition-colors hover:bg-paper-2">
                  {b.logo ? (
                    <img src={b.logo} alt={b.name} loading="lazy" decoding="async" className="max-h-10 max-w-[130px] object-contain grayscale transition duration-500 group-hover:scale-105 group-hover:grayscale-0" />
                  ) : (
                    <span className="text-[22px] font-semibold tracking-tight text-ink transition-colors group-hover:text-blue">{b.name}</span>
                  )}
                  <span className="text-[11.5px] text-ink-3">
                    {b.country} · {b.count} {b.count === 1 ? "product" : "products"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2 · The original four category tiles */}
      <section className="bg-paper-2 py-20" aria-labelledby="cats-title">
        <div className="wrap">
          <h2 id="cats-title" className="sr-only">
            Shop by category
          </h2>
          <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {tiles.map((c) => (
              <li key={c.slug}>
                <Link href={categoryHref(c.slug)} className="group flex h-full flex-col bg-white p-6 transition-shadow duration-500 hover:shadow-[0_20px_40px_-24px_rgba(9,29,53,.35)]">
                  <div className="relative aspect-square overflow-hidden">
                    {c.image && (
                      <img
                        src={c.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className={`h-full w-full transition-transform duration-700 group-hover:scale-[1.04] ${c.image.toLowerCase().endsWith(".png") ? "object-contain p-4" : "object-cover"}`}
                      />
                    )}
                  </div>
                  <h3 className="mt-5 text-[19px] leading-tight font-semibold">{c.name}</h3>
                  <span className="mt-auto pt-4 text-[13px] font-semibold text-blue">
                    Shop now <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3 · The original three service promos */}
      <section className="py-20" aria-labelledby="svc-title">
        <div className="wrap">
          <h2 id="svc-title" className="sr-only">
            Services
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { href: "/coffee-machine-rental", img: U + "2022/09/269676607_10158464593232231_3058514896104575945_n-1024x686.jpg", t: "Anytime rent a coffee machine" },
              { href: "/service-support", img: U + "2022/09/coffee-machine-servicing-e1664093655366-1024x786.jpg", t: "Get your machine serviced anytime" },
              { href: "/barista-training", img: U + "2026/08/Barista-CTH.jpg", t: "We teach coffee to professionals" },
            ].map((s) => (
              <Link key={s.href} href={s.href} className="group relative block aspect-[4/3] overflow-hidden bg-navy">
                <img src={s.img} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-[1.04]" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/30 to-transparent" aria-hidden="true" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <h3 className="max-w-[16ch] text-[22px] leading-tight font-semibold tracking-tight uppercase">{s.t}</h3>
                  <span className="mt-3 inline-block text-[13px] font-semibold text-sky">Read more →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4 · Brand machine rows, like the original's Astoria / Faema / Cime / Gaggia rows */}
      <section className="border-t border-line py-20" aria-labelledby="byb-title">
        <div className="wrap">
          <h2 id="byb-title" className="sr-only">
            Coffee machines by brand
          </h2>
          <BrandRows rows={rows} />
        </div>
      </section>

      {/* 5 · Grinders */}
      <section className="bg-paper-2 py-20" aria-labelledby="gr-title">
        <div className="wrap">
          <Head id="gr-title" title="Grinders" href="/product-category/coffee-grinders" cta={`All ${countIn("coffee-grinders")} grinders`} />
          <ProductGrid items={grinders} />
        </div>
      </section>

      {/* 6 · Barista tools */}
      <section className="py-20" aria-labelledby="tools-title">
        <div className="wrap">
          <Head id="tools-title" title="Barista tools & accessories" href="/product-category/cafe-tools-accessories" cta="All café tools" />
          <ProductGrid items={tools} />
        </div>
      </section>

      {/* 7 · Coffee beans feature (original copy) */}
      <section className="bg-paper-2 py-20" aria-labelledby="beans-title">
        <div className="wrap">
          <div className="mb-14 grid items-center gap-10 lg:grid-cols-2">
            <div className="photo aspect-[16/10]">
              <img src={U + "2026/01/Coffee-Beans.jpg"} alt="Smith’s roasted coffee beans" loading="lazy" decoding="async" />
            </div>
            <div>
              <p className="eyebrow text-blue">Smith’s Roastery</p>
              <h2 id="beans-title" className="display mt-2 text-[clamp(2rem,3.6vw,3.4rem)]">
                Coffee beans
              </h2>
              <p className="lede mt-5">
                Crafted from 100% premium Arabica beans, sourced from over 10 renowned origins around the world — including Bangladesh. As the original and largest coffee roaster in Bangladesh, we pioneered specialty coffee roasting in Dhaka, refining our craft through daily cuppings to perfect every roast.
              </p>
              <Link href="/product-category/coffee-beans" className="btn mt-8">
                Learn more <span className="arrow">→</span>
              </Link>
            </div>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {beans.map((b) => (
              <BeanCard key={b.id} p={b} />
            ))}
          </div>
        </div>
      </section>

      {/* 8 · Become a certified barista (original CTA) */}
      <section className="on-dark bg-navy py-20" aria-labelledby="train-title">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="eyebrow text-sky">Master the art of coffee</p>
            <h2 id="train-title" className="display mt-3 text-[clamp(2.2rem,4.4vw,4rem)] text-white">
              Become a certified barista
            </h2>
            <p className="lede mt-4">With Smith’s professional training program — including the UK-accredited {db.cth.title} ({db.cth.qualificationNumber}).</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/barista-training#courses" className="btn btn-light">
                View our courses <span className="arrow">→</span>
              </Link>
              <Link href="/cth" className="btn btn-ghost">
                CTH Level 2
              </Link>
            </div>
          </div>
          <ul className="grid gap-px bg-white/10 sm:grid-cols-2 lg:col-span-6">
            {db.courses
              .filter((c) => c.active)
              .map((c) => (
                <li key={c.slug}>
                  <Link href="/barista-training#book" className="group flex h-full flex-col bg-navy p-5 transition-colors hover:bg-navy-2">
                    <span className="text-[15px] font-medium group-hover:text-sky">{c.title}</span>
                    <span className="mt-1 text-[12.5px] text-white/55">
                      {c.days} day{c.days > 1 ? "s" : ""} · {c.sessionHours} h sessions
                    </span>
                    <span className="mt-3 text-[15px] font-semibold">{taka(c.price)}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </section>

      {/* 9 · Counters + partners */}
      <section className="py-20" aria-labelledby="proof-title">
        <div className="wrap">
          <h2 id="proof-title" className="sr-only">
            Smith’s in numbers
          </h2>
          <dl className="grid grid-cols-2 gap-y-10 text-center lg:grid-cols-4">
            {db.stats.map((s) => (
              <div key={s.label} className="px-4">
                <dd className="text-[clamp(40px,5vw,64px)] leading-none font-bold tracking-tight text-blue">
                  <Counter value={s.value} suffix={s.suffix} />
                </dd>
                <dt className="mx-auto mt-3 max-w-[22ch] text-[14px] text-ink-2">{s.label}</dt>
              </div>
            ))}
          </dl>
          <p className="eyebrow mt-20 text-center text-ink-3">Partners</p>
          <ul className="mt-6 grid grid-cols-2 items-center gap-px border border-line bg-line sm:grid-cols-4 lg:grid-cols-8">
            {db.partners.map((p) => (
              <li key={p.name} className="flex h-24 items-center justify-center bg-white p-5">
                <img src={p.logo} alt={p.name} loading="lazy" decoding="async" className="max-h-11 w-auto opacity-70 grayscale transition duration-500 hover:opacity-100 hover:grayscale-0" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 10 · Contact CTA (original: "Connect with us to learn more about the service") */}
      <section className="bg-blue py-14 text-white" aria-labelledby="cta-title">
        <div className="wrap flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <h2 id="cta-title" className="text-[clamp(1.5rem,2.6vw,2.25rem)] leading-tight font-semibold tracking-tight">
              Connect with us to learn more about the service
            </h2>
            <p className="mt-2 text-white/75">
              {db.settings.address} · {db.settings.hours}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="btn btn-light">
              Contact us <span className="arrow">→</span>
            </Link>
            <a href={`tel:${db.settings.phoneHref}`} className="btn btn-ghost light">
              {db.settings.phone}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
