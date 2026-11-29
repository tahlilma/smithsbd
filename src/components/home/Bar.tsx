"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Split } from "@/components/Split";
import { MakerLogo } from "@/components/MakerLogo";
import { bar, BAR_STAGES } from "@/components/three/state";

gsap.registerPlugin(ScrollTrigger);

const BarCanvas = dynamic(() => import("@/components/three/BarScene"), { ssr: false });

export type Maker = { slug: string; name: string; logo: string | null; href: string };
export type Station = {
  n: string;
  short: string;
  eyebrow: string;
  title: string;
  body: string;
  href: string;
  cta: string;
  stat: string;
  makers: Maker[];
  /** e.g. "Roasted by Smith’s" — the one station where Smith’s is the maker */
  tag?: string;
};
export type Service = { title: string; body: string; href: string; cta: string };

// which side of the screen each stage's copy sits on (the camera frames the object on the other side)
const SIDE = ["hero", "right", "left", "right", "left", "right", "finale"] as const;

export function Bar({ stations, services, makers }: { stations: Station[]; services: Service[]; makers: Maker[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const scrims = useRef<Record<string, HTMLDivElement | null>>({});
  const [ready, setReady] = useState(false);
  const [intro, setIntro] = useState<"skip" | "run" | "out">("skip");
  const [active, setActive] = useState(true);
  const [at, setAt] = useState(0);

  // intro (first visit per session): the room is dark until the scene is up, then the lights come on
  useEffect(() => {
    bar.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = true;
    try {
      seen = !!sessionStorage.getItem("smiths-bar");
      sessionStorage.setItem("smiths-bar", "1");
    } catch {}
    if (!seen && !bar.reduced) setIntro("run");
    // never hold anyone hostage to WebGL: open regardless after 4 s
    const t = setTimeout(() => setReady(true), 4000);
    return () => {
      clearTimeout(t);
      bar.open = false;
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    if (intro === "run") {
      const t = setTimeout(() => {
        setIntro("out");
        bar.open = true;
      }, 650);
      return () => clearTimeout(t);
    }
    bar.open = true;
  }, [ready, intro]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const sections = [...el.querySelectorAll<HTMLElement>("[data-stage]")];
    const set = (k: string, v: number) => {
      const s = scrims.current[k];
      if (s) s.style.opacity = String(Math.max(0, Math.min(1, v)));
    };
    const update = () => {
      // each section adds one stage as it rises from the bottom of the viewport to the top
      const vh = window.innerHeight;
      let s = 0;
      for (let i = 1; i < sections.length; i++) s += Math.min(1, Math.max(0, (vh - sections[i].getBoundingClientRect().top) / vh));
      s = Math.min(BAR_STAGES - 1, s);
      bar.stage = s;
      setAt((p) => (p === Math.round(s) ? p : Math.round(s)));
      const w = (side: string) => SIDE.reduce((acc, x, k) => (x === side ? acc + Math.max(0, 1 - Math.abs(s - k) * 1.4) : acc), 0);
      set("hero", w("hero"));
      set("left", w("left"));
      set("right", w("right"));
      set("finale", w("finale"));
      set("station", Math.min(1, s * 1.5) * Math.min(1, (BAR_STAGES - 1 - s) * 1.5));
    };
    const st = ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top", onUpdate: update, onRefresh: update });
    update();
    const move = (e: PointerEvent) => {
      bar.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      bar.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "200px 0px" });
    io.observe(el);
    return () => {
      io.disconnect();
      st.kill();
      window.removeEventListener("pointermove", move);
      bar.stage = 0;
    };
  }, []);

  const go = (i: number) => {
    const target = wrap.current?.querySelectorAll<HTMLElement>("[data-stage]")[i];
    if (!target) return;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o?: object) => void } }).__lenis;
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.6 });
    else target.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      {intro !== "skip" && (
        <div
          className={`fixed inset-0 z-[200] flex items-center justify-center bg-[#05080f] transition-opacity duration-[1100ms] ease-[var(--ease-smooth)] ${intro === "out" ? "pointer-events-none opacity-0" : ""}`}
          aria-hidden="true"
        >
          <div className="w-[min(320px,70vw)] text-center">
            <p className="eyebrow text-white/50">Smith’s · Dhaka</p>
            <p className="mt-4 text-[15px] text-white/80">Opening the bar</p>
            <span className="mt-6 block h-px w-full overflow-hidden bg-white/10">
              <span className={`block h-full origin-left bg-[#ffd9a8] transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] ${ready ? "scale-x-100" : "scale-x-[.7]"}`} />
            </span>
          </div>
        </div>
      )}

      <div ref={wrap} className="on-dark relative bg-[#070c16]">
        {/* the bar: one sticky canvas behind every stage */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="sticky top-0 h-svh w-full overflow-hidden">
            <BarCanvas onReady={() => setReady(true)} active={active} />
            {/* legibility: soft night falloff on whichever side carries the copy */}
            <div
              ref={(n) => void (scrims.current.hero = n)}
              className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,12,22,.9)_0%,rgba(7,12,22,.5)_30%,transparent_50%),linear-gradient(0deg,rgba(7,12,22,.92)_0%,rgba(7,12,22,.5)_14%,transparent_30%)]"
            />
            <div ref={(n) => void (scrims.current.left = n)} className="absolute inset-0 opacity-0 max-lg:hidden bg-[linear-gradient(90deg,rgba(7,12,22,.95)_0%,rgba(7,12,22,.82)_30%,rgba(7,12,22,.4)_46%,transparent_62%)]" />
            <div ref={(n) => void (scrims.current.right = n)} className="absolute inset-0 opacity-0 max-lg:hidden bg-[linear-gradient(270deg,rgba(7,12,22,.95)_0%,rgba(7,12,22,.82)_30%,rgba(7,12,22,.4)_46%,transparent_62%)]" />
            <div ref={(n) => void (scrims.current.station = n)} className="absolute inset-0 opacity-0 lg:hidden bg-[linear-gradient(0deg,rgba(7,12,22,.96)_0%,rgba(7,12,22,.8)_38%,transparent_62%)]" />
            <div ref={(n) => void (scrims.current.finale = n)} className="absolute inset-0 opacity-0 bg-[radial-gradient(ellipse_80%_70%_at_50%_55%,rgba(7,12,22,.78),rgba(7,12,22,.35))]" />
            {/* film grain + vignette keep the render from looking clinical */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(3,6,12,.55))]" />
          </div>
        </div>

        {/* a map of the counter: where you are, and a way to jump */}
        <nav
          aria-label="Walk the bar"
          className={`pointer-events-none sticky top-[calc(100svh-4.5rem)] z-20 -mb-[4.5rem] hidden h-[4.5rem] transition-opacity duration-500 lg:block ${at >= 1 && at <= stations.length ? "opacity-100" : "opacity-0"}`}
        >
          <ol className="wrap pointer-events-auto flex h-full items-center gap-7">
            {stations.map((s, i) => (
              <li key={s.n}>
                <button onClick={() => go(i + 1)} className={`group flex items-center gap-2.5 text-[12px] font-medium transition-colors ${at === i + 1 ? "text-white" : "text-white/40 hover:text-white/80"}`} aria-current={at === i + 1 ? "step" : undefined}>
                  <span className={`h-px transition-all duration-500 ${at === i + 1 ? "w-8 bg-[#ffd9a8]" : "w-3 bg-current"}`} />
                  {s.short}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        {/* 0 — the bar */}
        <section data-stage className="relative z-10 flex h-[calc(100svh-var(--topbar-h)-var(--header-h))] min-h-[560px] flex-col" aria-labelledby="bar-title">
          <div className="wrap flex flex-1 flex-col pt-[clamp(28px,6vh,72px)]">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <p className="eyebrow text-[#ffd9a8]/80" data-enter style={{ ["--d" as string]: intro === "skip" ? "0.1s" : "1.2s" }}>
                  <span className="max-sm:hidden">HoReCa solutions · </span>Official distributor · Dhaka
                </p>
                <Split
                  as="h1"
                  mode="load"
                  delay={intro === "skip" ? 150 : 1300}
                  id="bar-title"
                  text="Everything *behind the bar.*"
                  className="display mt-4 text-[length:clamp(3.2rem,8.4vw,9rem)] text-white"
                />
              </div>
              <div className="lg:col-span-4 lg:pb-2" data-enter style={{ ["--d" as string]: intro === "skip" ? "0.45s" : "1.7s" }}>
                <p className="text-[15px] leading-relaxed text-white/70">
                  We bring the world’s best coffee makers to Bangladesh — then install, service and teach every machine we sell. And we roast the beans.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/shop" className="btn btn-light">
                    Shop the range <span className="arrow">→</span>
                  </Link>
                  <button onClick={() => go(1)} className="btn btn-ghost">
                    Walk the bar
                  </button>
                </div>
              </div>
            </div>

            {/* the makers, always in view: brands stay the headline */}
            <div className="mt-auto pb-[76px] lg:pb-6" data-enter style={{ ["--d" as string]: intro === "skip" ? "0.7s" : "2s" }}>
              <div className="flex items-center gap-6 border-t border-white/10 pt-5">
                <p className="eyebrow shrink-0 text-white/45 max-sm:hidden">The makers we bring in</p>
                <div className="relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
                  <ul className="marquee items-center" aria-label="Brands Smith’s distributes">
                    {[0, 1].map((k) =>
                      makers.map((m) => (
                        <li key={k + m.slug} className="shrink-0 px-6" aria-hidden={k === 1 || undefined}>
                          <Link href={m.href} tabIndex={k === 1 ? -1 : undefined} title={m.name} className="flex h-10 items-center opacity-55 transition-opacity hover:opacity-100">
                            {m.logo ? (
                              <MakerLogo src={m.logo} alt={m.name} h={19} max={128} />
                            ) : (
                              <span className="text-[15px] font-semibold tracking-[0.14em] whitespace-nowrap text-white uppercase">{m.name}</span>
                            )}
                          </Link>
                        </li>
                      )),
                    )}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 1–5 — the stations along the counter */}
        {stations.map((s, i) => {
          const right = SIDE[i + 1] === "right";
          return (
            <section key={s.n} data-stage className="relative z-10 flex h-svh min-h-[600px] items-end pb-[84px] lg:items-center lg:pb-0" aria-labelledby={`st-${s.n}`}>
              <div className={`wrap flex ${right ? "lg:justify-end" : ""}`}>
                <div className="w-full max-w-[470px]">
                  <p className="flex items-baseline gap-4">
                    <span className="font-mono text-[13px] text-[#ffd9a8]">{s.n}</span>
                    <span className="eyebrow text-white/55">{s.eyebrow}</span>
                    {s.tag && <span className="ml-auto border border-[#ffd9a8]/40 px-2 py-0.5 text-[10.5px] font-semibold tracking-[0.1em] text-[#ffd9a8] uppercase">{s.tag}</span>}
                  </p>
                  <Split as="h2" id={`st-${s.n}`} text={s.title} className="display mt-4 text-[length:clamp(2.3rem,4.4vw,4.4rem)] text-white lg:mt-5" />
                  <p className="mt-3 text-[14px] leading-relaxed text-white/68 max-lg:line-clamp-2 lg:mt-5 lg:text-[16px]">
                    {s.body}
                  </p>
                  {s.makers.length > 0 && (
                    <div className="mt-4 border-t border-white/10 pt-3 lg:mt-7 lg:pt-5">
                      <p className="eyebrow text-white/40 max-lg:hidden">{s.tag ? "Also at this station" : "Makers at this station"}</p>
                      <ul className="no-bar -mx-[var(--gutter)] flex items-center gap-x-7 gap-y-1 overflow-x-auto px-[var(--gutter)] whitespace-nowrap lg:mx-0 lg:mt-3 lg:flex-wrap lg:gap-x-7 lg:overflow-visible lg:px-0">
                        {s.makers.map((m) => (
                          <li key={m.slug} className="shrink-0">
                            <Link href={m.href} title={m.name} className="flex h-10 items-center opacity-70 transition-opacity duration-300 hover:opacity-100 focus-visible:opacity-100">
                              {m.logo ? (
                                <MakerLogo src={m.logo} alt={m.name} h={19} max={124} />
                              ) : (
                                <span className="text-[15px] font-semibold tracking-[0.14em] text-white uppercase">{m.name}</span>
                              )}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="mt-5 flex items-center gap-5 lg:mt-8">
                    <Link href={s.href} className="btn btn-light">
                      {s.cta} <span className="arrow">→</span>
                    </Link>
                    <span className="text-[12.5px] text-white/50">{s.stat}</span>
                  </div>
                </div>
              </div>
            </section>
          );
        })}

        {/* 6 — the part that isn't for sale */}
        <section data-stage className="relative z-10 flex min-h-svh items-center py-24" aria-labelledby="behind-title">
          <div className="wrap">
            <div className="mx-auto max-w-[760px] text-center">
              <p className="eyebrow text-[#ffd9a8]/80">After the sale</p>
              <Split as="h2" id="behind-title" text="We stay *behind the bar* with you." className="display mx-auto mt-4 text-[length:clamp(2.6rem,6vw,6.2rem)] text-white" />
              <p className="mx-auto mt-6 max-w-[52ch] text-[15.5px] leading-relaxed text-white/68">
                Every machine comes with people: technicians who install and maintain it, trainers who teach your team, and a fleet to lend you while yours is in the workshop.
              </p>
            </div>
            <ul className="mt-14 grid gap-px overflow-hidden border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((s, i) => (
                <li key={s.href}>
                  <Link href={s.href} className="group flex h-full flex-col bg-[#070c16]/80 p-6 backdrop-blur-md transition-colors duration-500 hover:bg-[#0c1830]/90 lg:min-h-[250px] lg:p-7">
                    <span className="font-mono text-[12px] text-[#ffd9a8]">0{i + 1}</span>
                    <h3 className="mt-6 text-[21px] leading-tight font-semibold tracking-tight text-white">{s.title}</h3>
                    <p className="mt-3 text-[14px] leading-relaxed text-white/60">{s.body}</p>
                    <span className="mt-auto pt-6 text-[13px] font-semibold text-sky">
                      {s.cta} <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </>
  );
}
