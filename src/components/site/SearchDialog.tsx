"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icon";
import { taka } from "@/lib/format";

type Hit = { slug: string; name: string; brand: string | null; price: number | null; pricingMode: string; image: string | null };

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [cats, setCats] = useState<{ name: string; href: string }[]>([]);
  const router = useRouter();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (!q.trim()) {
      setHits([]);
      setCats([]);
      return;
    }
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const r = await fetch("/api/search?q=" + encodeURIComponent(q), { signal: ctl.signal });
        const j = await r.json();
        setHits(j.products);
        setCats(j.categories);
      } catch {}
    }, 140);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [q]);

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <dialog ref={ref} className="sheet fixed inset-x-0 top-0 w-full" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-label="Search">
      <div className="wrap py-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) go("/shop?q=" + encodeURIComponent(q.trim()));
          }}
          className="flex items-center gap-4 border-b border-ink pb-3"
        >
          <Icon name="search" size={26} />
          <label htmlFor="site-search" className="sr-only">
            Search products
          </label>
          <input
            id="site-search"
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search Astoria, Mazzer, Ethiopia, caramel…"
            className="display w-full bg-transparent text-[clamp(28px,4vw,52px)] outline-none placeholder:text-ink/25"
            autoComplete="off"
          />
          <button type="button" onClick={onClose} className="flex h-11 w-11 shrink-0 items-center justify-center" aria-label="Close search">
            <Icon name="close" />
          </button>
        </form>
        <div className="grid gap-8 py-6 md:grid-cols-[220px_1fr]">
          <div>
            <p className="eyebrow mb-3 text-ink-3">{q ? "Categories" : "Popular"}</p>
            <ul className="space-y-1 text-[14px]">
              {(q
                ? cats
                : [
                    { name: "Espresso machines", href: "/product-category/coffee-machines" },
                    { name: "Grinders", href: "/product-category/coffee-grinders" },
                    { name: "Coffee beans", href: "/product-category/coffee-beans" },
                    { name: "DaVinci syrups", href: "/product-category/sauces-syrups-powders/davinci-gourmet/syrups" },
                  ]
              ).map((c) => (
                <li key={c.href}>
                  <button onClick={() => go(c.href)} className="link text-left">
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <ul className="grid gap-x-6 sm:grid-cols-2">
            {hits.map((h) => (
              <li key={h.slug}>
                <Link href={"/product/" + h.slug} onClick={onClose} className="group flex items-center gap-4 border-b border-line py-3">
                  <span className="h-14 w-14 shrink-0 bg-white">{h.image && <img src={h.image} alt="" className="h-full w-full object-contain p-1" />}</span>
                  <span className="min-w-0 flex-1">
                    <span className="eyebrow block text-ink-3">{h.brand}</span>
                    <span className="block truncate text-[14px] group-hover:text-blue">{h.name}</span>
                  </span>
                  <span className="font-mono text-[12px] text-ink-2">{h.pricingMode === "priced" && h.price ? taka(h.price) : "Quote"}</span>
                </Link>
              </li>
            ))}
            {q && hits.length === 0 && <li className="text-ink-2">No products match “{q}”. Try a brand or a drink — or ask us on WhatsApp.</li>}
          </ul>
        </div>
      </div>
    </dialog>
  );
}
