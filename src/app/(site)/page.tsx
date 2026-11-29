import Link from "next/link";
import { readDB } from "@/lib/db";
import { categoryHref, countIn, published, toCard } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { Bar, type Maker, type Service, type Station } from "@/components/home/Bar";
import { Makers, type MakerRow } from "@/components/home/Makers";
import { Shelf, type ShelfTab } from "@/components/home/Shelf";
import { BeanCard } from "@/components/home/BeanCard";
import { Counter } from "@/components/Counter";
import { Split } from "@/components/Split";
import { taka, whatsappHref } from "@/lib/format";

const U = "https://smithsbd.com/wp-content/uploads/";

// what each maker is known for, as the makers index filters it
const KINDS: [string, string][] = [
  ["coffee-machines", "Espresso machines"],
  ["coffee-grinders", "Grinders"],
  ["coffee-roasters", "Roasters"],
  ["sauces-syrups-powders", "Flavours"],
  ["cafe-tools-accessories", "Tools"],
];

function Head({ eyebrow, title, body, id, dark = false, children }: { eyebrow: string; title: string; body?: string; id: string; dark?: boolean; children?: React.ReactNode }) {
  return (
    <div className="mb-12 grid gap-6 lg:mb-16 lg:grid-cols-12 lg:items-end">
      <div className="lg:col-span-7">
        <p className={`eyebrow ${dark ? "text-[#ffd9a8]/80" : "text-blue"}`}>{eyebrow}</p>
        <Split as="h2" id={id} text={title} className={`display mt-4 text-[length:clamp(2.4rem,5vw,5rem)] ${dark ? "text-white" : ""}`} />
      </div>
      <div className="lg:col-span-5 lg:pb-1">
        {body && (
          <p className={`text-[15px] leading-relaxed ${dark ? "text-white/65" : "text-ink-2"}`}>
            {body}
          </p>
        )}
        {children}
      </div>
    </div>
  );
}

export default function Home() {
  const db = readDB();
  const all = published();
  const brandBy = (slug: string) => db.brands.find((b) => b.slug === slug);
  const ofBrand = (slug: string) => all.filter((p) => p.brand === slug);
  const maker = (slug: string): Maker | null => {
    const b = brandBy(slug);
    return b ? { slug, name: b.name, logo: b.logo, href: "/brand/" + slug } : null;
  };
  const makersOf = (slugs: string[]) => slugs.map(maker).filter((m): m is Maker => !!m);
  const best = (list: Product[], n = 4) =>
    [...list]
      .sort((a, b) => Number(b.featured) - Number(a.featured) || Number(b.inStock) - Number(a.inStock) || b.images.length - a.images.length)
      .slice(0, n)
      .map(toCard);
  const inCat = (slug: string) => all.filter((p) => p.categories.includes(slug));
  const beanFrom = Math.min(...inCat("coffee-beans").filter((p) => p.price).map((p) => p.price!));

  /* ── the bar ── */
  const stations: Station[] = [
    {
      n: "01",
      short: "Espresso",
      eyebrow: "Espresso machines",
      title: "Italian iron, *set up in Dhaka.*",
      body: "We import espresso machines from the great Italian houses — Astoria, Faema, Victoria Arduino, Cime, Rocket — plus Gaggia and ROK for home and Dr. Coffee for offices. Our technicians deliver, plumb in and dial in every one.",
      href: "/product-category/coffee-machines",
      cta: "Shop machines",
      stat: `${countIn("coffee-machines")} machines in range`,
      makers: makersOf(["astoria", "faema", "victoria-arduino", "cime", "rocket", "gaggia", "rok", "dr-coffee", "jetinno"]),
    },
    {
      n: "02",
      short: "Grinding",
      eyebrow: "Coffee grinders",
      title: "Where the cup *is really made.*",
      body: "On-demand grinders from Mazzer, Mahlkönig, Ceado and Fiorenzato, matched to your machine and your menu — with burrs and spares kept in stock here, not in Milan.",
      href: "/product-category/coffee-grinders",
      cta: "Shop grinders",
      stat: `${countIn("coffee-grinders")} grinders in range`,
      makers: makersOf(["mazzer", "malkonig", "ceado", "fiorenzato", "victoria-arduino", "faema", "otto"]),
    },
    {
      n: "03",
      short: "Roasting",
      eyebrow: "Roasting & beans",
      tag: "Roasted by Smith’s",
      title: "The one thing *we make ourselves.*",
      body: "Our beans: 100% Arabica from more than ten origins, including Bangladesh, roasted in Dhaka and cupped every day. Roasting your own? We bring in Kaleido Sniper roasters, from 1 kg to 10 kg.",
      href: "/product-category/coffee-beans",
      cta: "Shop our beans",
      stat: `from ${taka(beanFrom)} · 250 g`,
      makers: makersOf(["kaleido"]),
    },
    {
      n: "04",
      short: "Flavours",
      eyebrow: "Sauces, syrups & powders",
      title: "A flavour for *every menu.*",
      body: "Official distributor of DaVinci Gourmet syrups and real-fruit mixes and Catcher Gourmet sauces and powders, stocked in bulk for café menus across the country.",
      href: "/product-category/sauces-syrups-powders",
      cta: "Shop flavours",
      stat: `${countIn("sauces-syrups-powders")} flavours`,
      makers: makersOf(["davinci-gourmet", "catcher-gourmet"]),
    },
    {
      n: "05",
      short: "Tools",
      eyebrow: "Café tools & accessories",
      title: "The small things *that matter.*",
      body: "Pitchers, tampers, knock boxes, scales and commercial blenders — the kit a bar reaches for a thousand times a day, and café furniture to go around it.",
      href: "/product-category/cafe-tools-accessories",
      cta: "Shop café tools",
      stat: `${countIn("cafe-tools-accessories")} tools & accessories`,
      makers: makersOf(["jtc"]),
    },
  ];

  const services: Service[] = [
    { title: "Machine rental", body: "Commercial machines and grinders for events, trials and pop-ups — delivered, set up and collected.", href: "/coffee-machine-rental", cta: "Rent a machine" },
    { title: "Service & support", body: "Servicing, maintenance contracts and genuine spares, by technicians trained on every brand we sell.", href: "/service-support", cta: "Book a service" },
    { title: "Barista training", body: `From a first shot to the UK-accredited ${db.cth.level} award, in our training bar in Gulshan.`, href: "/barista-training", cta: "See the courses" },
    { title: "Barista hire", body: "Trained baristas, a machine and the beans for your event, office day or launch.", href: "/coffee-machine-rental#barista-hire", cta: "Hire a barista" },
  ];

  // every maker we carry, official banners first
  const makerRows: MakerRow[] = [...db.brands]
    .sort((x, y) => Number(!!y.banner) - Number(!!x.banner) || x.order - y.order)
    .map((b) => {
      const list = ofBrand(b.slug);
      const lead = best(list, 1)[0];
      return {
        slug: b.slug,
        name: b.name,
        country: b.country,
        logo: b.logo,
        preview: b.banner ? { src: b.banner, kind: "banner" as const } : lead?.image ? { src: lead.image.thumb, kind: "product" as const } : null,
        count: list.length,
        kinds: KINDS.filter(([cat]) => list.some((p) => p.categories.includes(cat))).map(([, k]) => k),
        official: !!b.banner || b.official,
      };
    })
    .filter((b) => b.count > 0);
  const marquee = makerRows.map((r) => ({ slug: r.slug, name: r.name, logo: r.logo, href: "/brand/" + r.slug }));

  /* ── shelves ── */
  const byMaker = ["astoria", "faema", "victoria-arduino", "cime", "gaggia", "rocket"].flatMap((slug): ShelfTab[] => {
    const b = brandBy(slug);
    const list = ofBrand(slug).filter((p) => p.categories.includes("coffee-machines"));
    return b && list.length ? [{ key: slug, label: b.name, logo: b.logo, sub: `${list.length} ${list.length === 1 ? "machine" : "machines"}`, href: "/brand/" + slug, more: `Everything from ${b.name}`, items: best(list) }] : [];
  });

  const counter: ShelfTab[] = (
    [
      ["coffee-grinders", "Grinders", inCat("coffee-grinders")],
      ["cafe-tools-accessories", "Barista tools", all.filter((p) => p.categories.includes("coffee-accessories") || p.categories.includes("blenders"))],
      ["sauces-syrups-powders", "Flavours", inCat("sauces-syrups-powders")],
      ["coffee-roasters", "Roasters", inCat("coffee-roasters")],
    ] as [string, string, Product[]][]
  ).map(([slug, label, list]) => ({ key: slug, label, sub: `${countIn(slug)} in range`, href: categoryHref(slug), more: `All ${label.toLowerCase()}`, items: best(list) }));

  const beans = inCat("coffee-beans")
    .filter((p) => p.inStock && p.variants.length)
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

  const s = db.settings;

  return (
    <>
      <Bar stations={stations} services={services} makers={marquee} />

      {/* the makers: who we bring in, as an index */}
      <section className="on-dark relative bg-[#070c16] pt-10 pb-28 lg:pb-36" aria-labelledby="makers-body">
        <div className="wrap">
          <div className="mb-16 h-px bg-gradient-to-r from-transparent via-[#ffd9a8]/30 to-transparent" aria-hidden="true" />
          <Head
            dark
            id="makers-body"
            eyebrow="Official distributor"
            title={`${makerRows.length} makers. *One counter in Dhaka.*`}
            body="We buy direct from the factories, keep the stock and spares here, and train our technicians on every brand we sell — so the warranty is honoured down the road, not overseas."
          >
            <Link href="/shop" className="btn btn-light mt-6">
              Shop the full range <span className="arrow">→</span>
            </Link>
          </Head>
          <Makers rows={makerRows} />
        </div>
      </section>

      {/* espresso machines, maker by maker */}
      <section className="bg-paper py-24 lg:py-32" aria-labelledby="bymaker-body">
        <div className="wrap">
          <Head
            id="bymaker-body"
            eyebrow="Espresso machines"
            title="Choose the machine, *by maker.*"
            body="From two-group workhorses for a busy high-street bar to a single group for the kitchen at home. Not sure which? Our team will spec it for your menu and volume."
          />
          <Shelf tabs={byMaker} label="Espresso machines by maker" />
        </div>
      </section>

      {/* the roastery: the part that's ours */}
      <section className="relative overflow-hidden bg-[#100b08] py-24 text-white lg:py-32" aria-labelledby="roast-body">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_20%_30%,rgba(176,123,71,.22),transparent_70%)]" aria-hidden="true" />
        <div className="wrap relative">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="relative lg:col-span-6">
              <div className="photo aspect-[4/3] sm:aspect-[16/11] lg:aspect-[4/5]">
                <img src={U + "2026/01/Coffee-Beans.jpg"} alt="Freshly roasted Smith’s coffee beans" loading="lazy" decoding="async" />
              </div>
              <p className="absolute right-4 bottom-4 left-4 flex justify-between bg-[#100b08]/80 px-4 py-3 text-[12px] text-white/75 backdrop-blur-md sm:right-auto sm:gap-10">
                <span>Roasted in Dhaka</span>
                <span className="font-mono text-[#e7c7a2]">10+ origins</span>
              </p>
            </div>
            <div className="lg:col-span-5 lg:col-start-8">
              <p className="eyebrow text-[#e7c7a2]">Smith’s Roastery</p>
              <Split as="h2" id="roast-body" text="Roasted here, *cupped every day.*" className="display mt-4 text-[length:clamp(2.4rem,5vw,5rem)] text-white [&_.italic-accent]:text-[#e7c7a2]" />
              <p className="mt-6 text-[15.5px] leading-relaxed text-white/68">
                Crafted from 100% premium Arabica beans, sourced from over 10 renowned origins around the world — including Bangladesh. As the original and largest coffee roaster in Bangladesh, we pioneered specialty coffee roasting in Dhaka, refining our craft through daily cuppings to perfect every roast.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/product-category/coffee-beans" className="btn btn-light">
                  All our beans <span className="arrow">→</span>
                </Link>
                <Link href={categoryHref("single-origin")} className="btn btn-ghost light">
                  Single origins
                </Link>
              </div>
            </div>
          </div>
          {/* phones: a swipeable row of bags (stacked, four cards were nearly three screens tall) */}
          <div className="no-bar -mx-[var(--gutter)] mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-[var(--gutter)] px-[var(--gutter)] pb-2 text-ink sm:mx-0 sm:mt-16 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:mt-20 lg:grid-cols-4">
            {beans.map((b) => (
              <div key={b.id} className="w-[80%] shrink-0 snap-start sm:w-auto [&>article]:h-full">
                <BeanCard p={b} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* the rest of the counter */}
      <section className="bg-paper-2 py-24 lg:py-32" aria-labelledby="counter-body">
        <div className="wrap">
          <Head
            id="counter-body"
            eyebrow="On the counter"
            title="Everything else *a bar runs on.*"
            body="Grinders, barista tools, flavours and roasters, from the same makers the bars you love already trust."
          />
          <Shelf tabs={counter} label="Shop by kind" />
        </div>
      </section>

      {/* the academy */}
      <section className="on-dark bg-blue py-24 text-white lg:py-32" aria-labelledby="train-body">
        <div className="wrap grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-white/70">Smith’s Barista Academy</p>
            <Split as="h2" id="train-body" text="Become a *certified barista.*" className="display mt-4 text-[length:clamp(2.4rem,5vw,5rem)] text-white [&_.italic-accent]:text-sky" />
            <p className="mt-6 max-w-[46ch] text-[15.5px] leading-relaxed text-white/75">
              Master the art of coffee with Smith’s professional training program — including the UK-accredited {db.cth.title} ({db.cth.qualificationNumber}).
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/barista-training#book" className="btn btn-light">
                Book a course <span className="arrow">→</span>
              </Link>
              <Link href="/cth" className="btn btn-ghost">
                CTH {db.cth.level}
              </Link>
            </div>
          </div>
          <ol className="border-t border-white/20 lg:col-span-6 lg:col-start-7">
            {db.courses
              .filter((c) => c.active)
              .map((c, i) => (
                <li key={c.slug} className="border-b border-white/20">
                  <Link href="/barista-training#courses" className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-4 py-5">
                    <span className="font-mono text-[12px] text-white/50">{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="block text-[17px] font-medium transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-1.5 lg:text-[19px]">{c.title}</span>
                      <span className="mt-1 block text-[12.5px] text-white/55">
                        {c.days} day{c.days > 1 ? "s" : ""} · {c.sessionHours} h sessions
                      </span>
                    </span>
                    <span className="font-mono text-[14px]">{taka(c.price)}</span>
                  </Link>
                </li>
              ))}
          </ol>
        </div>
      </section>

      {/* proof */}
      <section className="bg-paper py-24 lg:py-28" aria-labelledby="proof-title">
        <div className="wrap">
          <h2 id="proof-title" className="sr-only">
            Smith’s in numbers
          </h2>
          <dl className="grid grid-cols-2 border-t border-line lg:grid-cols-4">
            {db.stats.map((x, i) => (
              <div key={x.label} className={`border-b border-line py-8 pr-4 lg:border-b-0 lg:py-10 ${i % 2 ? "pl-5 max-lg:border-l" : ""} ${i > 0 ? "lg:border-l lg:pl-6" : ""}`}>
                <dd className="text-[clamp(2.6rem,5.4vw,5rem)] leading-none font-semibold tracking-[-0.04em] text-blue">
                  <Counter value={x.value} suffix={x.suffix} />
                </dd>
                <dt className="mt-4 max-w-[20ch] text-[14px] text-ink-2">{x.label}</dt>
              </div>
            ))}
          </dl>
          <div className="mt-16 flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-12">
            <p className="eyebrow shrink-0 text-ink-3">Coffee for teams at</p>
            <div className="relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
              <ul className="marquee items-center [animation-duration:32s]">
                {[0, 1].map((k) =>
                  db.partners.map((p) => (
                    <li key={k + p.name} className="flex h-16 shrink-0 items-center px-5 sm:h-20 sm:px-8" aria-hidden={k === 1 || undefined}>
                      <img src={p.logo} alt={p.name} loading="lazy" decoding="async" className="max-h-10 w-auto opacity-60 grayscale transition duration-500 hover:opacity-100 hover:grayscale-0" />
                    </li>
                  )),
                )}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* visit */}
      <section className="on-dark bg-navy py-24 text-white lg:py-28" aria-labelledby="visit-title">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow text-sky">Showroom & training bar · Gulshan</p>
            <Split as="h2" id="visit-title" text="Connect with us to learn *more about the service.*" className="display mt-4 text-[length:clamp(2.2rem,4.4vw,4.4rem)] text-white" />
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact" className="btn btn-light">
                Contact us <span className="arrow">→</span>
              </Link>
              <a href={whatsappHref(s.whatsappNumber, s.whatsappMessage)} target="_blank" rel="noopener" className="btn btn-wa">
                WhatsApp
              </a>
              <a href={`tel:${s.phoneHref}`} className="btn btn-ghost">
                {s.phone}
              </a>
            </div>
          </div>
          <dl className="grid gap-6 text-[14px] sm:grid-cols-2 lg:col-span-5">
            <div>
              <dt className="eyebrow text-white/45">Address</dt>
              <dd className="mt-2 leading-relaxed text-white/80">
                <a href={s.mapUrl} target="_blank" rel="noopener" className="link-u">
                  {s.address}
                </a>
              </dd>
            </div>
            <div>
              <dt className="eyebrow text-white/45">Open</dt>
              <dd className="mt-2 leading-relaxed text-white/80">{s.hours}</dd>
              <dt className="eyebrow mt-5 text-white/45">Email</dt>
              <dd className="mt-2 text-white/80">
                <a href={`mailto:${s.email}`} className="link-u">
                  {s.email}
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
