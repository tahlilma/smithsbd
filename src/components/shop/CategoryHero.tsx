import Link from "next/link";
import { Crumbs } from "@/components/ui";

/**
 * The original smithsbd.com category hero: full-bleed photo under a dark overlay, centred white title,
 * sub-categories (brands) with product counts underneath.
 */
export function CategoryHero({
  title,
  description,
  crumbs,
  image,
  chips,
  eyebrow,
  logo,
}: {
  title: string;
  description?: string;
  crumbs: { name: string; href?: string }[];
  image?: string | null;
  chips?: { name: string; href: string; count: number; on?: boolean; logo?: string | null }[];
  eyebrow?: string;
  logo?: string | null;
}) {
  return (
    <>
      <section className="on-dark relative isolate overflow-hidden bg-[#202020]">
        {/* brand banners carry baked-in text, so the photo is softened into an ambient backdrop behind the title */}
        {image && <img src={image} alt="" className="absolute inset-0 -z-10 h-full w-full scale-110 object-cover object-right blur-[6px]" fetchPriority="high" />}
        <div className="absolute inset-0 -z-10 bg-[#091d35]/70" aria-hidden="true" />
        <div className="wrap flex min-h-[300px] flex-col items-center justify-center py-14 text-center lg:min-h-[380px]">
          {logo && <img src={logo} alt="" className="mb-5 h-12 w-auto max-w-[220px] object-contain brightness-0 invert" data-enter />}
          {eyebrow && (
            <p className="eyebrow text-sky" data-enter>
              {eyebrow}
            </p>
          )}
          <h1 className="display mt-3 text-[clamp(2.4rem,6vw,4.75rem)] text-white" data-enter style={{ ["--d" as string]: "0.2s" }}>
            {title}
          </h1>
          {chips && chips.length > 0 && (
            <ul className="mt-8 flex max-w-5xl flex-wrap justify-center gap-x-1 gap-y-1" data-enter style={{ ["--d" as string]: "0.35s" }}>
              {chips.map((c) => (
                <li key={c.href}>
                  <Link
                    href={c.href}
                    aria-current={c.on ? "true" : undefined}
                    className={`group inline-flex min-h-10 items-center gap-2 px-3 text-[14px] font-medium text-white/85 transition-colors hover:text-white ${c.on ? "text-white" : ""}`}
                  >
                    <span className={`border-b pb-0.5 transition-colors ${c.on ? "border-white" : "border-transparent group-hover:border-white/60"}`}>{c.name}</span>
                    <span className="text-[11px] text-white/55">{c.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <div className="border-b border-line bg-paper-2">
        <div className="wrap flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between">
          <Crumbs items={crumbs} />
          {description && <p className="line-clamp-2 max-w-3xl text-[13.5px] text-ink-2 lg:text-right">{description}</p>}
        </div>
      </div>
    </>
  );
}
