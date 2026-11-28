"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Split } from "@/components/Split";
import { story, STAGES, type HeroModel } from "@/components/three/state";

gsap.registerPlugin(ScrollTrigger);

const StoryCanvas = dynamic(() => import("@/components/three/StoryScene"), { ssr: false });

// night (brand stage) → pale blue → light panel → navy → deep blue
const GROUNDS = ["#0a1424", "#eaf1f8", "#f2f5f8", "#091d35", "#0b2f5c"];
const SLIDE_MS = 6500;

export type Chapter = {
  n: string;
  eyebrow: string;
  title: string;
  body: string;
  href: string;
  cta: string;
  links: { name: string; href: string }[];
  stat: string;
};

export type HeroBrand = {
  slug: string;
  name: string;
  href: string;
  logo: string | null;
  banner: string;
  country: string;
  line: string;
  count: number;
  model: HeroModel;
  color: string;
};

export function Story({ chapters, brands }: { chapters: Chapter[]; brands: HeroBrand[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const rail = useRef<HTMLUListElement>(null);
  const [ready, setReady] = useState(false);
  const [pct, setPct] = useState(0);
  const [loaderGone, setLoaderGone] = useState(false);
  const [skipLoader, setSkip] = useState(true);
  const [active, setActive] = useState(true);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hold, setHold] = useState(false); // hover / focus on the hero pauses the cycle
  const [reduced, setReduced] = useState(false);
  const b = brands[idx];

  // preloader: count to 100 while the canvas boots (first visit per session only)
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(reduce);
    if (sessionStorage.getItem("smiths-intro") || reduce) {
      setLoaderGone(true);
      return;
    }
    setSkip(false);
    sessionStorage.setItem("smiths-intro", "1");
    const t0 = performance.now();
    let raf = 0;
    const loop = () => {
      const t = Math.min(1, (performance.now() - t0) / 1300);
      setPct(Math.round((1 - Math.pow(1 - t, 3)) * 100));
      if (t < 1) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  useEffect(() => {
    if (pct === 100 && ready) {
      const t = setTimeout(() => setLoaderGone(true), 250);
      return () => clearTimeout(t);
    }
  }, [pct, ready]);

  // the 3D object and its finish follow the brand on stage; on narrow screens the rail scrolls to the active tab
  useEffect(() => {
    story.hero.model = b.model;
    story.hero.color = b.color;
    const ul = rail.current;
    const li = ul?.children[idx] as HTMLElement | undefined;
    if (ul && li && ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: li.offsetLeft - ul.offsetLeft - 16, behavior: "smooth" });
  }, [b, idx]);

  // brand cycle with a live progress bar; stops while hovered/focused, paused, scrolled away or under reduced motion
  useEffect(() => {
    if (paused || hold || reduced || !active || brands.length < 2) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = () => {
      const p = Math.min(1, (performance.now() - t0) / SLIDE_MS);
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      if (p >= 1) setIdx((n) => (n + 1) % brands.length);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [idx, paused, hold, reduced, active, brands.length]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const mix = gsap.utils.interpolate(GROUNDS);
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        story.stage = self.progress * (STAGES - 1);
        el.style.backgroundColor = mix(self.progress) as string;
        // the brand backdrop belongs to the hero; it dissolves as the story starts
        if (backdrop.current) backdrop.current.style.opacity = String(Math.max(0, 1 - story.stage * 1.6));
      },
    });
    const move = (e: PointerEvent) => {
      story.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      story.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    // stop rendering (and cycling) once the story is off screen
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "200px 0px" });
    io.observe(el);
    return () => {
      io.disconnect();
      st.kill();
      window.removeEventListener("pointermove", move);
      story.stage = 0;
    };
  }, []);

  return (
    <>
      {!skipLoader && (
        <div
          className={`fixed inset-0 z-[200] flex flex-col justify-between bg-navy p-[var(--gutter)] text-white transition-transform duration-[900ms] ease-[var(--ease-out-expo)] ${loaderGone ? "-translate-y-full" : ""}`}
          aria-hidden="true"
        >
          <p className="eyebrow text-sky">Smith’s · Official distributor · Dhaka</p>
          <div className="flex items-end justify-between gap-6">
            <p className="display text-[clamp(56px,12vw,200px)]">
              Brewing<span className="text-sky">.</span>
            </p>
            <p className="text-[clamp(40px,8vw,120px)] leading-none font-semibold tabular-nums">{pct}%</p>
          </div>
        </div>
      )}

      <div ref={wrap} className="relative" style={{ backgroundColor: GROUNDS[0] }}>
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="sticky top-0 h-svh w-full overflow-hidden">
            {/* brand backdrop: the official-distributor banner, blurred into a moody set for the 3D object */}
            <div ref={backdrop} className="absolute inset-0">
              {brands.map((x, n) => (
                <img
                  key={x.slug}
                  src={x.banner}
                  alt=""
                  loading={n === 0 ? "eager" : "lazy"}
                  decoding="async"
                  className={`absolute inset-0 h-full w-full scale-110 object-cover object-right blur-[14px] brightness-[0.62] saturate-[1.15] transition-opacity duration-[1400ms] ${n === idx ? "opacity-100" : "opacity-0"}`}
                />
              ))}
              <div className="absolute inset-0 bg-gradient-to-r from-[#060d18] via-[#060d18]/80 to-[#060d18]/10" />
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#060d18]/90 to-transparent" />
              <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#060d18]/60 to-transparent" />
            </div>
            <StoryCanvas onReady={() => setReady(true)} active={active} />
          </div>
        </div>

        {/* stage 0 — the brand stage (the original site's "OFFICIAL DISTRIBUTOR {Brand}" banner, rebuilt in 3D) */}
        <section
          className="on-dark relative z-10 flex min-h-[calc(100svh-var(--topbar-h))] flex-col lg:min-h-[calc(100svh-var(--header-h)-var(--topbar-h))]"
          aria-labelledby="hero-title"
          onMouseEnter={() => setHold(true)}
          onMouseLeave={() => setHold(false)}
          onFocusCapture={() => setHold(true)}
          onBlurCapture={() => setHold(false)}
        >
          <div className="wrap flex items-start pt-10 lg:flex-1 lg:items-center lg:pt-0">
            <div className="max-w-[600px] lg:max-w-[48%]">
              <h1 id="hero-title" className="eyebrow text-sky" data-enter style={{ ["--d" as string]: "0.1s" }}>
                Smith’s · Official distributor in Bangladesh
              </h1>

              {/* the brand mark swaps with the slide; keyed so its entrance plays each time */}
              <div key={b.slug} className="mt-6 flex min-h-[clamp(84px,11vw,150px)] items-end" aria-live="polite">
                {b.logo ? (
                  <img src={b.logo} alt={b.name} className="h-[clamp(56px,7.5vw,104px)] w-auto max-w-full object-contain object-left brightness-0 invert" data-enter style={{ ["--d" as string]: "0s" }} />
                ) : (
                  <Split as="p" mode="load" text={b.name} className="display text-[clamp(4rem,10vw,9.5rem)] text-white" />
                )}
              </div>
              <p key={b.slug + "-l"} className="mt-6 line-clamp-2 max-w-[46ch] text-[clamp(15px,1.15vw,17px)] leading-relaxed text-white/70" data-enter style={{ ["--d" as string]: "0.15s" }}>
                <span className="font-semibold text-white">{b.country}.</span> {b.line}
              </p>
              <div className="mt-8 flex flex-wrap gap-3" data-enter style={{ ["--d" as string]: "0.3s" }}>
                <Link href={b.href} className="btn btn-light">
                  Explore {b.name} {b.count > 0 && <span className="text-ink-3">· {b.count}</span>} <span className="arrow">→</span>
                </Link>
                <Link href="/contact" className="btn btn-ghost">
                  Request a quote
                </Link>
              </div>
            </div>
          </div>

          {/* brand rail */}
          <div className="wrap pt-8 pb-6 lg:pt-0 lg:pb-8" data-enter style={{ ["--d" as string]: "0.5s" }}>
            <div className="flex items-stretch border-t border-white/15">
              <ul ref={rail} className="no-bar flex min-w-0 flex-1 overflow-x-auto" role="tablist" aria-label="Official distributor brands">
                {brands.map((x, n) => (
                  <li key={x.slug} className="min-w-[120px] flex-1">
                    <button
                      role="tab"
                      aria-selected={n === idx}
                      onClick={() => setIdx(n)}
                      className={`relative flex h-20 w-full items-center justify-center px-3 transition-opacity duration-300 ${n === idx ? "opacity-100" : "opacity-45 hover:opacity-90"}`}
                    >
                      {x.logo ? (
                        <img src={x.logo} alt={x.name} className="max-h-7 max-w-[100px] object-contain brightness-0 invert" />
                      ) : (
                        <span className="text-[17px] font-semibold tracking-tight whitespace-nowrap text-white">{x.name}</span>
                      )}
                      <span className="absolute inset-x-3 top-0 h-[2px] bg-white/15" aria-hidden="true">
                        {n === idx && <span ref={bar} className="block h-full origin-left bg-sky" style={{ transform: paused || reduced ? "scaleX(1)" : "scaleX(0)" }} />}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <button
                onClick={() => setPaused((p) => !p)}
                className="flex w-14 shrink-0 items-center justify-center text-white/70 hover:text-white"
                aria-label={paused ? "Play brand slideshow" : "Pause brand slideshow"}
              >
                {paused ? (
                  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                    <path d="M3 1.5v11l9-5.5z" fill="currentColor" />
                  </svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                    <path d="M3 1.5h3v11H3zM8 1.5h3v11H8z" fill="currentColor" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </section>

        {chapters.map((c, i) => {
          const right = i % 2 === 1; // copy alternates opposite the object: machines left, grinders right, beans left, flavours right
          const dark = i >= 2;
          return (
            <section key={c.n} className={`relative z-10 flex min-h-svh items-end pb-28 lg:items-center lg:py-24 ${dark ? "on-dark" : ""}`} aria-labelledby={`ch-${c.n}`}>
              <div className={`wrap flex ${right ? "lg:justify-end" : ""}`}>
                <div className={`w-full max-w-[520px] p-6 backdrop-blur-[2px] lg:p-0 ${dark ? "bg-black/20 lg:bg-transparent" : "bg-paper/70 lg:bg-transparent"}`}>
                  <p className={`eyebrow ${dark ? "text-sky" : "text-blue"}`}>
                    {c.n} — {c.eyebrow}
                  </p>
                  <Split as="h2" text={c.title} className={`display mt-3 text-[length:clamp(2.3rem,6vw,6rem)] lg:mt-4 ${dark ? "text-white" : ""}`} />
                  <p id={`ch-${c.n}`} className="lede mt-4 max-lg:line-clamp-3 max-lg:text-[14.5px] lg:mt-6">
                    {c.body}
                  </p>
                  <ul className="mt-7 hidden flex-wrap gap-2 lg:flex">
                    {c.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className="chip">
                          {l.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex items-center gap-6 lg:mt-8">
                    <Link href={c.href} className={`btn ${dark ? "btn-light" : ""}`}>
                      {c.cta} <span className="arrow">→</span>
                    </Link>
                    <span className="text-[12px] opacity-70">{c.stat}</span>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
