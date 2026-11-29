"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { cartCount, useCart, useHydrated, useWishlist } from "@/lib/store";
import { Icon } from "@/components/Icon";
import { SearchDialog } from "./SearchDialog";

type MenuLink = { name: string; href: string; count?: number; logo?: string | null };
type Featured = { name: string; href: string; image: string | null; brand: string | null; price: string };
export type MenuCategory = {
  key: string;
  label: string;
  name: string;
  href: string;
  count: number;
  banner: string | null;
  children: MenuLink[];
  brands: MenuLink[];
  featured: Featured[];
};
export type MenuData = {
  categories: MenuCategory[];
  segments: { name: string; href: string; blurb: string }[];
  courses: { name: string; price: number }[];
};

export function Header({ menu, topBar, phone, phoneHref }: { menu: MenuData; topBar: string; phone: string; phoneHref: string }) {
  const [panel, setPanel] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  const openCart = useCart((s) => s.setOpen);
  const wish = useWishlist((s) => s.ids.length);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setPanel(null);
    setMobile(false);
  }, [pathname]);

  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      setHidden(y > 240 && y > last && !panel);
      last = y;
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [panel]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPanel(null);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = mobile ? "hidden" : "";
  }, [mobile]);

  const open = (p: string | null) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setPanel(p);
  };
  const close = () => {
    closeTimer.current = setTimeout(() => setPanel(null), 140);
  };

  const item = (key: string | null, label: string, href: string) => (
    <li key={label} onMouseEnter={() => open(key)} onMouseLeave={close}>
      <Link
        href={href}
        className="link py-2 text-[13px] font-medium whitespace-nowrap"
        aria-expanded={key ? panel === key : undefined}
        onFocus={() => open(key)}
        aria-current={pathname === href || pathname.startsWith(href + "/") ? "page" : undefined}
      >
        {label}
      </Link>
    </li>
  );
  const activeCat = menu.categories.find((c) => c.key === panel);

  return (
    <>
      <div className="relative z-50 bg-blue text-white">
        <div className="wrap flex h-[var(--topbar-h)] items-center justify-between gap-4 text-[12.5px]">
          <p className="truncate">
            <span className="hidden sm:inline">{topBar} · </span>
            <a href={`tel:${phoneHref}`} className="link font-medium">
              {phone}
            </a>
          </p>
          <div className="hidden items-center gap-6 md:flex">
            <Link href="/about-us" className="link">
              About us
            </Link>
            <Link href="/barista-training" className="link">
              Barista training
            </Link>
            <Link href="/distributor" className="link">
              Become a distributor
            </Link>
            <Link href="/contact" className="link">
              Contact
            </Link>
          </div>
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 transition-transform duration-500 ease-[var(--ease-out-expo)] ${hidden ? "-translate-y-full" : ""}`}
        onMouseLeave={close}
      >
        <div className={`border-b transition-colors duration-300 ${scrolled || panel ? "border-line bg-paper/95 backdrop-blur-md" : "border-transparent bg-paper"}`}>
          <div className="wrap flex h-[var(--header-h)] items-center gap-6">
            <button className="-ml-2 flex h-11 w-11 items-center justify-center xl:hidden" onClick={() => setMobile(true)} aria-label="Open menu" aria-expanded={mobile}>
              <Icon name="menu" />
            </button>
            <Link href="/" className="shrink-0" aria-label="Smith's home">
              <Logo height="46px" />
            </Link>

            <nav aria-label="Primary" className="mx-auto hidden xl:block">
              <ul className="flex items-center gap-6 2xl:gap-8">
                {menu.categories.map((c) => item(c.key, c.label, c.href))}
                {item("services", "Services", "/services")}
                {item(null, "Events", "/events")}
              </ul>
            </nav>

            <div className="ml-auto flex items-center gap-1 xl:ml-0">
              <button onClick={() => setSearch(true)} className="flex h-11 items-center gap-2 px-2 text-[13px] hover:text-blue" aria-label="Search products">
                <Icon name="search" />
              </button>
              <Link href="/my-account" className="hidden h-11 w-11 items-center justify-center hover:text-blue sm:flex" aria-label="My account">
                <Icon name="user" />
              </Link>
              <Link href="/wishlist" className="relative hidden h-11 w-11 items-center justify-center hover:text-blue sm:flex" aria-label="Wishlist">
                <Icon name="heart" />
                {hydrated && wish > 0 && <span className="absolute top-1.5 right-1 font-mono text-[10px]">{wish}</span>}
              </Link>
              <button onClick={() => openCart(true)} className="flex h-11 items-center gap-1.5 px-2 text-[13px] font-medium hover:text-blue" aria-label="Open bag">
                <Icon name="bag" />
                <span className="font-mono text-[12px]">({hydrated ? cartCount(lines) : 0})</span>
              </button>
            </div>
          </div>
        </div>

        <div
          className={`absolute inset-x-0 top-full border-b border-line bg-paper shadow-[0_30px_60px_-30px_rgba(9,29,53,.25)] transition-[opacity,transform] duration-300 ease-[var(--ease-out-expo)] ${panel ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"}`}
          onMouseEnter={() => panel && open(panel)}
          onMouseLeave={close}
        >
          {activeCat && <CategoryPanel c={activeCat} segments={activeCat.key === "coffee-machines" ? menu.segments : []} />}
          {panel === "services" && <ServicesPanel courses={menu.courses} />}
        </div>
      </header>
      {panel && <div className="fixed inset-0 z-40 bg-navy/20" onMouseEnter={close} aria-hidden="true" />}

      {mobile && <MobileMenu menu={menu} onClose={() => setMobile(false)} phone={phone} phoneHref={phoneHref} onSearch={() => setSearch(true)} />}
      <SearchDialog open={search} onClose={() => setSearch(false)} />
    </>
  );
}

function CategoryPanel({ c, segments }: { c: MenuCategory; segments: { name: string; href: string }[] }) {
  const brandLed = c.brands.length >= 3;
  return (
    <div className="wrap grid grid-cols-12 gap-8 py-9">
      <div className="col-span-3">
        <p className="eyebrow text-ink-3">{brandLed ? "Shop by brand" : "Browse"}</p>
        <ul className="mt-4 space-y-0.5">
          {c.children.map((x) => (
            <li key={x.href}>
              <Link href={x.href} className="group flex items-baseline justify-between gap-3 py-1.5 text-[14px]">
                <span className="transition-colors group-hover:text-blue">{x.name}</span>
                <span className="font-mono text-[11px] text-ink-3">{x.count}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href={c.href} className="btn btn-sm mt-6">
          All {c.name.toLowerCase()} · {c.count} <span className="arrow">→</span>
        </Link>
      </div>

      <div className="col-span-5 border-l border-line pl-8">
        {brandLed ? (
          <>
            <p className="eyebrow text-ink-3">Official brands</p>
            <ul className="mt-4 grid grid-cols-3 gap-px bg-line">
              {c.brands.slice(0, 9).map((b) => (
                <li key={b.href}>
                  <Link href={b.href} className="group flex h-[76px] items-center justify-center bg-paper px-4 transition-colors hover:bg-white" aria-label={b.name}>
                    {b.logo ? (
                      <img src={b.logo} alt="" className="max-h-9 max-w-[110px] object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105" />
                    ) : (
                      <span className="display text-[24px] leading-none group-hover:text-blue">{b.name}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
            {segments.length > 0 && (
              <>
                <p className="eyebrow mt-6 text-ink-3">Machines by use</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {segments.map((s) => (
                    <li key={s.href}>
                      <Link href={s.href} className="chip min-h-9 text-[12.5px]">
                        {s.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        ) : (
          c.banner && (
            <Link href={c.href} className="photo block aspect-[16/9] bg-white">
              <img src={c.banner} alt="" />
            </Link>
          )
        )}
      </div>

      <div className="col-span-4 grid grid-cols-2 gap-4">
        {c.featured.map((f) => (
          <Link key={f.href} href={f.href} className="group block">
            <div className="photo aspect-square bg-white">
              {f.image && <img src={f.image} alt="" className="!object-contain p-4" />}
            </div>
            {f.brand && <p className="eyebrow mt-3 text-ink-3">{f.brand}</p>}
            <p className="mt-1 line-clamp-2 text-[13.5px] leading-snug group-hover:text-blue">{f.name}</p>
            <p className="mt-1 font-mono text-[12px] text-ink-2">{f.price}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

function ServicesPanel({ courses }: { courses: { name: string; price: number }[] }) {
  const items = [
    { href: "/coffee-machine-rental", t: "Coffee machine rental", d: "Machine, grinder and kit for events, offices and pop-ups." },
    { href: "/service-support", t: "Service & support", d: "AMC and PMC contracts, repairs and genuine parts." },
    { href: "/coffee-machine-rental#barista-hire", t: "Barista hire", d: "Trained baristas for your event or launch." },
    { href: "/distributor", t: "Become a distributor", d: "Sub-dealership for machines and grinders." },
  ];
  return (
    <div className="wrap grid grid-cols-12 gap-8 py-9">
      <div className="col-span-7 grid grid-cols-2 gap-x-8 gap-y-6">
        {items.map((i, n) => (
          <Link key={i.href} href={i.href} className="group border-t border-line pt-4">
            <span className="font-mono text-[11px] text-ink-3">0{n + 1}</span>
            <span className="display mt-2 block text-[28px] leading-none group-hover:text-blue">{i.t}</span>
            <span className="mt-2 block text-[13.5px] text-ink-2">{i.d}</span>
          </Link>
        ))}
      </div>
      <Link href="/barista-training" className="group col-span-5 block bg-navy p-7 text-paper">
        <span className="eyebrow text-sky">Barista training · from ৳{Math.min(...courses.map((c) => c.price)).toLocaleString()}</span>
        <span className="display mt-3 block text-[34px] leading-[0.95] group-hover:text-sky">We teach coffee to professionals.</span>
        <span className="mt-4 block text-[13.5px] text-paper/70">{courses.length} in-house courses plus the UK-accredited CTH Level 2 Award in Barista Skills.</span>
        <span className="mt-5 inline-block font-mono text-[11px] tracking-widest uppercase">See courses →</span>
      </Link>
    </div>
  );
}

function MobileMenu({ menu, onClose, phone, phoneHref, onSearch }: { menu: MenuData; onClose: () => void; phone: string; phoneHref: string; onSearch: () => void }) {
  const [openCat, setOpenCat] = useState<string | null>(null);
  return (
    <div className="fixed inset-0 z-[90] flex flex-col overflow-y-auto overscroll-contain bg-paper pb-[env(safe-area-inset-bottom,0px)]" role="dialog" aria-modal="true" aria-label="Menu" data-lenis-prevent>
      <div className="wrap flex h-[var(--header-h)] shrink-0 items-center justify-between border-b border-line">
        <Logo height="36px" />
        <button onClick={onClose} className="flex h-11 w-11 items-center justify-center" aria-label="Close menu" aria-expanded="true">
          <Icon name="close" />
        </button>
      </div>
      <div className="wrap flex-1 py-6">
        <button
          onClick={() => {
            onClose();
            onSearch();
          }}
          className="input flex items-center gap-3 text-left text-ink-3"
        >
          <Icon name="search" /> Search machines, grinders, beans…
        </button>
        <ul className="mt-6">
          {menu.categories.map((c) => (
            <li key={c.href} className="border-b border-line">
              <div className="flex items-center justify-between">
                <Link href={c.href} className="display py-3 text-[30px] leading-none">
                  {c.name}
                </Link>
                {c.children.length > 0 && (
                  <button
                    className="flex h-11 w-11 items-center justify-center"
                    onClick={() => setOpenCat(openCat === c.href ? null : c.href)}
                    aria-expanded={openCat === c.href}
                    aria-label={`Show ${c.name} ${c.brands.length >= 3 ? "brands" : "subcategories"}`}
                  >
                    <Icon name={openCat === c.href ? "minus" : "plus"} />
                  </button>
                )}
              </div>
              {openCat === c.href && (
                <ul className="grid grid-cols-2 gap-x-4 pb-4">
                  {c.children.map((x) => (
                    <li key={x.href}>
                      <Link href={x.href} className="flex min-h-11 items-center text-[14px] text-ink-2">
                        {x.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
        <ul className="mt-8 grid grid-cols-2 text-[15px]">
          {[
            ["/services", "Services"],
            ["/coffee-machine-rental", "Rental"],
            ["/service-support", "Service & support"],
            ["/barista-training", "Barista training"],
            ["/cth", "CTH Level 2"],
            ["/events", "Events"],
            ["/about-us", "About us"],
            ["/contact", "Contact"],
            ["/distributor", "Distributor"],
            ["/blog", "Journal"],
            ["/my-account", "My account"],
            ["/wishlist", "Wishlist"],
          ].map(([h, t]) => (
            <li key={h}>
              <Link href={h} className="flex min-h-11 items-center">
                {t}
              </Link>
            </li>
          ))}
        </ul>
        <a href={`tel:${phoneHref}`} className="btn btn-block mt-8">
          Call {phone}
        </a>
      </div>
    </div>
  );
}
