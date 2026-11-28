import type { Metadata } from "next";
import { readDB } from "@/lib/db";
import { PageHero } from "@/components/ui";

export const metadata: Metadata = { title: "Events — Coffee Festival Dhaka", description: "Smith’s at Coffee Festival Dhaka 2024, 2025 and 2026 — live brewing, commercial machines and barista masterclasses at ICCB." };

export default function EventsPage() {
  const { events, settings } = readDB();
  return (
    <>
      <PageHero
        eyebrow="Events"
        title={
          <>
            Coffee Festival Dhaka, <em>every year since the first.</em>
          </>
        }
        lede="Bangladesh’s biggest coffee experience. We bring the machines, the baristas and a 360° look at roasting, grinding, brewing and training — all under one roof."
        crumbs={[{ name: "Events" }]}
      >
        {events.map((e) => (
          <a key={e.slug} href={"#" + e.slug} className="chip">
            {e.title.match(/20\d\d/)?.[0]}
          </a>
        ))}
      </PageHero>
      {events.map((e, i) => (
        <section key={e.slug} id={e.slug} className={`scroll-mt-28 py-20 lg:py-28 ${i % 2 ? "bg-paper-2" : ""}`} aria-labelledby={e.slug + "-t"}>
          <div className="wrap grid gap-12 lg:grid-cols-12">
            <div className={`lg:col-span-7 ${i % 2 ? "lg:order-2" : ""}`}>
              <div className="photo aspect-[16/10]">
                <img src={e.image} alt={e.title} loading="lazy" />
              </div>
            </div>
            <div className={`lg:col-span-5 ${i % 2 ? "lg:order-1" : ""}`}>
              <p className="eyebrow text-blue">{e.dates}</p>
              <h2 id={e.slug + "-t"} className="display h-md mt-3">
                {e.title}
              </h2>
              <p className="mt-3 text-[15px] italic text-ink-2">{e.subtitle}</p>
              <dl className="mt-8 space-y-5 border-t border-line pt-6">
                {e.highlights.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[15px] font-medium">{k}</dt>
                    <dd className="mt-1 text-[14.5px] text-ink-2">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6 font-mono text-[12px] text-ink-3 uppercase">
                {e.venue}
                {i === events.length - 1 && <> · Hotline {settings.eventsPhone}</>}
              </p>
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
