import { readDB } from "@/lib/db";
import { Crumbs } from "@/components/ui";

// NOTE for the business owner: these policies are drafted from how the site works today
// (cash on delivery, flat delivery fee, quote requests, GA4 + Meta Pixel). Have them reviewed before launch.
export function LegalPage({ title, updated, sections }: { title: string; updated: string; sections: [string, string[]][] }) {
  const s = readDB().settings;
  return (
    <article className="wrap max-w-4xl py-10 lg:py-16">
      <Crumbs items={[{ name: title }]} />
      <h1 className="display h-xl mt-10">{title}</h1>
      <p className="mt-4 font-mono text-[12px] text-ink-3 uppercase">Last updated {updated}</p>
      <div className="prose-smiths mt-12 text-[16px]">
        {sections.map(([h, paras]) => (
          <section key={h}>
            <h2>{h}</h2>
            {paras.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </section>
        ))}
        <h2>Contact</h2>
        <p>
          Smith’s, {s.address}. Phone {s.phone}, email <a href={`mailto:${s.email}`}>{s.email}</a>.
        </p>
      </div>
    </article>
  );
}
