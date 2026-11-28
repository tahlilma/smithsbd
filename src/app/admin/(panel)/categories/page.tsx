import { readDB } from "@/lib/db";
import { countIn } from "@/lib/catalog";
import { saveCategory } from "../../actions";
import { AdminHead, Saved } from "../ui";

export const metadata = { title: "Categories" };

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const db = readDB();
  const tops = db.categories.filter((c) => !c.parent).sort((a, b) => a.order - b.order);
  const ordered = tops.flatMap((t) => [t, ...db.categories.filter((c) => c.parent === t.slug)]);
  return (
    <>
      <AdminHead title="Categories" sub="Names, descriptions and artwork for the shop menu, category pages and home tiles." />
      <Saved show={!!saved} text={`Saved ${saved}.`} />
      <div className="space-y-3">
        {ordered.map((c) => (
          <details key={c.slug} className={`group border border-line bg-white ${c.parent ? "ml-6" : ""}`}>
            <summary className="flex cursor-pointer list-none items-center gap-4 px-4 py-3">
              <span className="h-10 w-10 shrink-0 bg-paper">{c.image && <img src={c.image} alt="" className="h-full w-full object-contain p-0.5" />}</span>
              <span className="flex-1 text-[14.5px] font-medium">{c.name}</span>
              <span className="font-mono text-[11.5px] text-ink-3">
                {countIn(c.slug)} products · /{c.slug}
              </span>
              <span className="transition-transform group-open:rotate-45">+</span>
            </summary>
            <form action={saveCategory} className="grid gap-4 border-t border-line p-4 md:grid-cols-2">
              <input type="hidden" name="slug" value={c.slug} />
              <label className="field">
                <span className="label">Name</span>
                <input name="name" defaultValue={c.name} className="input" />
              </label>
              <label className="field">
                <span className="label">Menu order</span>
                <input name="order" type="number" defaultValue={c.order} className="input" />
              </label>
              <label className="field md:col-span-2">
                <span className="label">Description (shown on the category page)</span>
                <textarea name="description" defaultValue={c.description} className="input" rows={3} />
              </label>
              <label className="field">
                <span className="label">Tile image URL</span>
                <input name="image" defaultValue={c.image ?? ""} className="input font-mono !text-[12.5px]" />
              </label>
              <label className="field">
                <span className="label">Banner image URL</span>
                <input name="heroImage" defaultValue={c.heroImage ?? ""} className="input font-mono !text-[12.5px]" />
              </label>
              <label className="check md:col-span-2">
                <input type="checkbox" name="showInMenu" defaultChecked={c.showInMenu} /> Show in the shop menu
              </label>
              <div>
                <button className="btn btn-sm">Save {c.name}</button>
              </div>
            </form>
          </details>
        ))}
      </div>
    </>
  );
}
