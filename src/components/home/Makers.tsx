"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";

export type MakerRow = {
  slug: string;
  name: string;
  country: string;
  logo: string | null;
  /** official-distributor banner, else the maker's lead product shot */
  preview: { src: string; kind: "banner" | "product" } | null;
  count: number;
  kinds: string[];
  official: boolean;
};

const FILTERS = ["All", "Espresso machines", "Grinders", "Roasters", "Flavours", "Tools"] as const;

/** Every maker Smith’s distributes, as an index you can filter; hovering a row shows that maker’s work. */
export function Makers({ rows }: { rows: MakerRow[] }) {
  const [f, setF] = useState<(typeof FILTERS)[number]>("All");
  // phones: the first eight rows, then the rest on request (22 rows is three screens of scrolling)
  const [all, setAll] = useState(false);
  const FOLD = 8;
  const [hover, setHover] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const list = useMemo(() => (f === "All" ? rows : rows.filter((r) => r.kinds.includes(f))), [rows, f]);
  const counts = useMemo(() => Object.fromEntries(FILTERS.map((x) => [x, x === "All" ? rows.length : rows.filter((r) => r.kinds.includes(x)).length])), [rows]);
  const current = rows.find((r) => r.slug === hover);
  // previews are only fetched once their row has been pointed at
  const [seen, setSeen] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    if (hover && !seen.has(hover)) setSeen((s) => new Set(s).add(hover));
  }, [hover, seen]);

  // the preview trails the pointer with a little lag (fine pointers only)
  useEffect(() => {
    const el = box.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const x = gsap.quickTo(el, "x", { duration: 0.55, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.55, ease: "power3" });
    const move = (e: PointerEvent) => {
      x(e.clientX + 28);
      y(e.clientY - 120);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return (
    <div onPointerLeave={() => setHover(null)}>
      <div className="no-bar -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)]" role="group" aria-label="Filter makers">
        {FILTERS.map((x) => (
          <button key={x} onClick={() => setF(x)} aria-pressed={f === x} className={`chip shrink-0 ${f === x ? "is-on" : ""}`}>
            {x} <span className="count">{counts[x]}</span>
          </button>
        ))}
      </div>

      <ul className="mt-10 grid border-t border-white/12 lg:grid-cols-2 lg:gap-x-14">
        {list.map((r, i) => (
          <li key={r.slug} className={`border-b border-white/12 ${!all && i >= FOLD ? "max-lg:hidden" : ""}`}>
            <Link
              href={"/brand/" + r.slug}
              onPointerEnter={() => setHover(r.slug)}
              onFocus={() => setHover(r.slug)}
              onBlur={() => setHover(null)}
              className={`group grid grid-cols-[auto_1fr_auto] items-center gap-x-5 py-5 transition-opacity duration-300 lg:grid-cols-[2.5rem_1fr_auto] lg:py-6 ${hover && hover !== r.slug ? "lg:opacity-40" : ""}`}
            >
              <span className="font-mono text-[12px] text-white/35 max-lg:hidden">{String(i + 1).padStart(2, "0")}</span>
              <span className="flex h-11 w-11 items-center justify-center bg-white/[.06] lg:hidden" aria-hidden="true">
                {r.logo ? <img src={r.logo} alt="" className="max-h-5 max-w-8 object-contain brightness-0 invert" /> : <span className="text-[13px] font-semibold">{r.name[0]}</span>}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[clamp(1.35rem,2.2vw,2.1rem)] leading-none font-semibold tracking-[-0.03em] text-white transition-[color,transform] duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-2 group-hover:text-[#ffd9a8]">
                  {r.name}
                </span>
                <span className="mt-2 block truncate text-[12.5px] text-white/50">
                  {r.kinds.join(" · ")} · {r.country}
                </span>
              </span>
              <span className="flex items-center justify-end gap-3 text-[13px] text-white/60">
                <span className="font-mono">{r.count}</span>
                <span className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
                  →
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {!all && list.length > FOLD && (
        <button onClick={() => setAll(true)} className="btn btn-ghost btn-block mt-6 lg:hidden">
          Show all {list.length} makers
        </button>
      )}

      <div
        ref={box}
        className={`pointer-events-none fixed top-0 left-0 z-40 hidden w-[340px] overflow-hidden bg-white shadow-[0_30px_80px_-20px_rgba(0,0,0,.6)] transition-[opacity,scale] duration-300 ease-[var(--ease-out-expo)] lg:block ${current?.preview ? "scale-100 opacity-100" : "scale-90 opacity-0"}`}
        aria-hidden="true"
      >
        <div className="relative aspect-[4/3]">
          {rows
            .filter((r) => r.preview && seen.has(r.slug))
            .map((r) => (
              <img
                key={r.slug}
                src={r.preview!.src}
                alt=""
                decoding="async"
                className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${r.slug === hover ? "opacity-100" : "opacity-0"} ${r.preview!.kind === "banner" ? "object-cover object-[14%_50%]" : "object-contain p-6"}`}
              />
            ))}
        </div>
        <div className="flex items-center justify-between gap-3 bg-[#070c16] px-4 py-3 text-[12px] text-white">
          <span className="font-semibold">{current?.name}</span>
          <span className="text-white/55">{current?.official ? "Official distributor" : current?.country}</span>
        </div>
      </div>
    </div>
  );
}
