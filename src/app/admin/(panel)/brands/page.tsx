import { readDB } from "@/lib/db";
import { saveBrand } from "../../actions";
import { AdminHead, Saved } from "../ui";

export const metadata = { title: "Brands" };

export default async function BrandsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const db = readDB();
  const blank = { slug: "", name: "", country: "", banner: null, logo: null, official: false, story: "", order: db.brands.length };
  return (
    <>
      <AdminHead title="Brands" sub="Official-distributor brands show in the home page brand index with their banner." />
      <Saved show={!!saved} text={`Saved ${saved}.`} />
      <div className="space-y-3">
        {[...db.brands.sort((a, b) => a.order - b.order), blank].map((b) => (
          <details key={b.slug || "new"} className="group border border-line bg-white" open={!b.slug ? false : undefined}>
            <summary className="flex cursor-pointer list-none items-center gap-4 px-4 py-3">
              <span className="h-10 w-24 shrink-0 overflow-hidden bg-navy">{b.banner && <img src={b.banner} alt="" className="h-full w-full object-cover" />}</span>
              <span className="flex-1 text-[14.5px] font-medium">{b.name || "+ Add a brand"}</span>
              <span className="font-mono text-[11.5px] text-ink-3">
                {b.slug && `${db.products.filter((p) => p.brand === b.slug).length} products`} {b.official && "· official"}
              </span>
            </summary>
            <form action={saveBrand} className="grid gap-4 border-t border-line p-4 md:grid-cols-2">
              {b.slug ? (
                <input type="hidden" name="slug" value={b.slug} />
              ) : (
                <label className="field">
                  <span className="label">Slug</span>
                  <input name="slug" className="input font-mono" required />
                </label>
              )}
              <label className="field">
                <span className="label">Name</span>
                <input name="name" defaultValue={b.name} className="input" required />
              </label>
              <label className="field">
                <span className="label">Country</span>
                <input name="country" defaultValue={b.country} className="input" />
              </label>
              <label className="field">
                <span className="label">Order</span>
                <input name="order" type="number" defaultValue={b.order} className="input" />
              </label>
              <label className="field md:col-span-2">
                <span className="label">Banner image URL (1920 × 500)</span>
                <input name="banner" defaultValue={b.banner ?? ""} className="input font-mono !text-[12.5px]" />
              </label>
              <label className="field md:col-span-2">
                <span className="label">Logo URL (PNG/SVG — white backgrounds are blended away)</span>
                <input name="logo" defaultValue={b.logo ?? ""} className="input font-mono !text-[12.5px]" />
              </label>
              <label className="field md:col-span-2">
                <span className="label">Brand story</span>
                <textarea name="story" defaultValue={b.story} className="input" rows={3} />
              </label>
              <label className="check md:col-span-2">
                <input type="checkbox" name="official" defaultChecked={b.official} /> Smith’s is the official distributor
              </label>
              <div>
                <button className="btn btn-sm">{b.slug ? `Save ${b.name}` : "Add brand"}</button>
              </div>
            </form>
          </details>
        ))}
      </div>
    </>
  );
}
