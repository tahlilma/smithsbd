import Link from "next/link";

export function SectionHead({ eyebrow, title, children, dark = false, id }: { eyebrow: string; title: React.ReactNode; children?: React.ReactNode; dark?: boolean; id?: string }) {
  return (
    <div className="mb-12 grid gap-6 lg:grid-cols-12 lg:items-end">
      <div className="lg:col-span-8">
        <p className={`eyebrow ${dark ? "text-sky" : "text-blue"}`}>{eyebrow}</p>
        <h2 id={id} className="display h-lg mt-4">
          {title}
        </h2>
      </div>
      {children && <div className="lg:col-span-4 lg:justify-self-end">{children}</div>}
    </div>
  );
}

export function Crumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="font-mono text-[11.5px] tracking-wide text-ink-3 uppercase">
      {/* phones: one line; the long product name truncates instead of wrapping the trail */}
      <ol className="flex min-w-0 items-center gap-2 sm:flex-wrap">
        <li className="shrink-0">
          <Link href="/" className="link">
            Home
          </Link>
        </li>
        {items.map((it, i) => (
          <li key={it.name} className={`flex min-w-0 items-center gap-2 ${i === items.length - 1 ? "" : "shrink-0 max-sm:[&:nth-last-child(n+3)]:hidden"}`}>
            <span aria-hidden="true">/</span>
            {it.href ? (
              <Link href={it.href} className="link whitespace-nowrap">
                {it.name}
              </Link>
            ) : (
              <span aria-current="page" className="truncate text-ink">
                {it.name}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Editorial page header used by content pages. */
export function PageHero({
  eyebrow,
  title,
  lede,
  crumbs,
  image,
  children,
  dark = false,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lede?: string;
  crumbs?: { name: string; href?: string }[];
  image?: string;
  children?: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <section className={`${dark ? "on-dark bg-navy" : ""} border-b border-line`}>
      <div className={`wrap grid gap-10 pt-10 pb-14 lg:pt-14 lg:pb-20 ${image ? "lg:grid-cols-12 lg:items-end" : ""}`}>
        <div className={image ? "lg:col-span-6" : "max-w-4xl"}>
          {crumbs && <Crumbs items={crumbs} />}
          <p className={`eyebrow mt-10 ${dark ? "text-sky" : "text-blue"}`} data-enter>
            {eyebrow}
          </p>
          <h1 className="display h-xl mt-4" data-enter style={{ ["--d" as string]: "0.25s" }}>
            {title}
          </h1>
          {lede && (
            <p className="lede mt-6" data-enter style={{ ["--d" as string]: "0.4s" }}>
              {lede}
            </p>
          )}
          {children && (
            <div className="mt-8 flex flex-wrap gap-3" data-enter style={{ ["--d" as string]: "0.5s" }}>
              {children}
            </div>
          )}
        </div>
        {image && (
          <div className="photo aspect-[4/3] lg:col-span-6" data-enter style={{ ["--d" as string]: "0.3s" }}>
            <img src={image} alt="" />
          </div>
        )}
      </div>
    </section>
  );
}

export function Checklist({ items, dark = false }: { items: string[]; dark?: boolean }) {
  return (
    <ul className="space-y-3">
      {items.map((t) => (
        <li key={t} className="flex gap-3 text-[15px]">
          <span className={`mt-[9px] h-[7px] w-[7px] shrink-0 ${dark ? "bg-sky" : "bg-blue"}`} aria-hidden="true" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}
