import type { Metadata } from "next";
import Link from "next/link";
import { readDB } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { PageHero } from "@/components/ui";

export const metadata: Metadata = { title: "Journal", description: "Guides and news from Smith’s on coffee equipment, cafés and coffee culture in Bangladesh." };

export default function BlogPage() {
  const { posts } = readDB();
  return (
    <>
      <PageHero eyebrow="Journal" title={<>Notes from <em>the bar.</em></>} lede="Buying guides, café know-how and news from the Smith’s team." crumbs={[{ name: "Journal" }]} />
      <section className="py-16 lg:py-24">
        <div className="wrap grid gap-12 md:grid-cols-2">
          {posts.map((p) => (
            <Link key={p.slug} href={"/" + p.slug} className="group block">
              <div className="photo aspect-[16/10]">
                <img src={p.cover} alt="" loading="lazy" />
              </div>
              <p className="eyebrow mt-5 text-ink-3">{fmtDate(p.publishedAt)}</p>
              <h2 className="display mt-2 text-[clamp(28px,2.8vw,40px)] leading-none group-hover:text-blue">{p.title}</h2>
              <p className="mt-3 text-[15px] text-ink-2">{p.excerpt}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
