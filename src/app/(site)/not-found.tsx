import Link from "next/link";

export default function NotFound() {
  return (
    <section className="wrap flex min-h-[70svh] flex-col justify-center py-20">
      <p className="eyebrow text-blue">404 · Page not found</p>
      <h1 className="display h-xxl mt-4 max-w-[12ch]">
        This shot <em>didn’t pull.</em>
      </h1>
      <p className="lede mt-6">The page may have moved when we rebuilt the site. Search the range, or head back to the shop.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/shop" className="btn">
          Browse the shop <span className="arrow">→</span>
        </Link>
        <Link href="/contact" className="btn btn-ghost">
          Contact us
        </Link>
      </div>
    </section>
  );
}
