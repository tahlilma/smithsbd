import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readDB } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { Crumbs } from "@/components/ui";

// Catch-all: blog posts keep their original root-level URLs (e.g. /exploring-top-coffee-machine-suppliers-in-bangladesh);
// anything else falls through to the site's 404 inside the normal header and footer.
type Props = { params: Promise<{ rest: string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { rest } = await params;
  const post = rest.length === 1 ? readDB().posts.find((p) => p.slug === rest[0]) : null;
  return post ? { title: post.title, description: post.excerpt } : { title: "Page not found" };
}

export default async function CatchAll({ params }: Props) {
  const { rest } = await params;
  const post = rest.length === 1 ? readDB().posts.find((p) => p.slug === rest[0]) : null;
  if (!post) notFound();
  return (
    <article>
      <header className="wrap max-w-4xl pt-8 pb-12">
        <Crumbs items={[{ name: "Journal", href: "/blog" }, { name: post.title }]} />
        <p className="eyebrow mt-12 text-blue">
          {fmtDate(post.publishedAt)} · {post.author}
        </p>
        <h1 className="display h-xl mt-4" data-enter>
          {post.title}
        </h1>
      </header>
      <div className="photo wrap aspect-[21/9] max-w-6xl !px-0">
        <img src={post.cover} alt="" />
      </div>
      <div className="wrap max-w-3xl py-16">
        <div className="prose-smiths text-[16.5px]" dangerouslySetInnerHTML={{ __html: post.body }} />
        <Link href="/blog" className="btn btn-ghost mt-12">
          ← Back to the journal
        </Link>
      </div>
    </article>
  );
}
