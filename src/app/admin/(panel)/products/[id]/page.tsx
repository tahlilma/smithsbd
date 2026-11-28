import Link from "next/link";
import { notFound } from "next/navigation";
import { readDB } from "@/lib/db";
import type { Product } from "@/lib/types";
import { deleteProduct, saveProduct } from "../../../actions";
import { AdminHead, Field, Saved } from "../../ui";
import { ConfirmButton } from "@/components/ConfirmButton";

export default async function ProductEdit({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const db = readDB();
  const isNew = id === "new";
  const p: Partial<Product> = isNew
    ? { status: "draft", pricingMode: "quote", inStock: true, categories: [], segments: [], images: [], variants: [], specs: [], notes: [] }
    : (db.products.find((x) => x.id === Number(id)) ?? notFound());
  const tops = db.categories.filter((c) => !c.parent);
  const ta = "input font-mono !text-[13px]";
  return (
    <>
      <p className="mb-4 text-[13px]">
        <Link href="/admin/products" className="link">
          ← All products
        </Link>
      </p>
      <AdminHead title={isNew ? "New product" : p.name!} sub={isNew ? "Saved as a draft until you publish it." : `ID ${p.id} · last updated ${p.updatedAt?.slice(0, 10)}`}>
        {!isNew && (
          <Link href={`/product/${p.slug}`} target="_blank" className="btn btn-ghost btn-sm">
            View on site ↗
          </Link>
        )}
      </AdminHead>
      <Saved show={!!sp.saved} text="Product saved." />
      {sp.error && (
        <p role="alert" className="mb-6 border-l-2 border-bad bg-white px-4 py-3 text-[14px]">
          {sp.error === "slug" ? "Another product already uses that URL slug." : "A product name is required."}
        </p>
      )}
      <form action={saveProduct} className="grid gap-8 xl:grid-cols-[1fr_340px]">
        <input type="hidden" name="id" value={isNew ? "" : p.id} />
        <div className="space-y-8">
          <fieldset className="grid gap-5 border border-line bg-white p-5 md:grid-cols-2">
            <legend className="eyebrow px-2 text-ink-3">Basics</legend>
            <Field label="Name" wide>
              <input name="name" defaultValue={p.name} className="input" required />
            </Field>
            <Field label="URL slug" hint="Leave blank to generate from the name.">
              <input name="slug" defaultValue={p.slug} className="input font-mono" />
            </Field>
            <Field label="Brand">
              <select name="brand" defaultValue={p.brand ?? ""} className="input">
                <option value="">—</option>
                {db.brands.map((b) => (
                  <option key={b.slug} value={b.slug}>
                    {b.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Short description (HTML)" wide>
              <textarea name="short" defaultValue={p.short} className={ta} rows={4} />
            </Field>
            <Field label="Full description (HTML)" wide>
              <textarea name="description" defaultValue={p.description} className={ta} rows={10} />
            </Field>
          </fieldset>

          <fieldset className="grid gap-5 border border-line bg-white p-5 md:grid-cols-2">
            <legend className="eyebrow px-2 text-ink-3">Images</legend>
            <Field label="Image URLs" hint="One per line. The first is the main image; the second shows on hover." wide>
              <textarea name="images" defaultValue={p.images?.map((i) => i.src).join("\n")} className={ta} rows={4} />
            </Field>
            <div className="flex flex-wrap gap-2 md:col-span-2">
              {p.images?.map((i) => (
                <img key={i.src} src={i.thumb} alt="" className="h-20 w-20 bg-paper object-contain p-1" />
              ))}
            </div>
          </fieldset>

          <fieldset className="grid gap-5 border border-line bg-white p-5 md:grid-cols-2">
            <legend className="eyebrow px-2 text-ink-3">Specifications</legend>
            <Field label="Spec rows" hint="One per line: Group | Name | Value. Groups: Performance & Capacity, Dimensions & Weight, Electrical & Power." wide>
              <textarea name="specs" defaultValue={p.specs?.map((s) => `${s.group} | ${s.name} | ${s.value}`).join("\n")} className={ta} rows={8} />
            </Field>
            <Field label="Tasting notes (beans)" hint="One per line: Label: value — e.g. Origin: Brazil, Vietnam" wide>
              <textarea name="notes" defaultValue={p.notes?.map((n) => `${n.label}: ${n.value}`).join("\n")} className={ta} rows={4} />
            </Field>
            <div className="grid grid-cols-5 gap-3 md:col-span-2">
              {(["aroma", "balance", "sweetness", "acidity", "body"] as const).map((k) => (
                <Field key={k} label={k}>
                  <input name={"f_" + k} type="number" min={0} max={5} defaultValue={p.flavour?.[k] ?? ""} className="input" />
                </Field>
              ))}
            </div>
            <Field label="Roast level">
              <input name="roast" defaultValue={p.roast ?? ""} className="input" />
            </Field>
            <Field label="Card badge" hint="e.g. 2GR — shown on the product image.">
              <input name="badge" defaultValue={p.badge ?? ""} className="input" />
            </Field>
          </fieldset>
        </div>

        <div className="space-y-8">
          <fieldset className="space-y-4 border border-line bg-white p-5">
            <legend className="eyebrow px-2 text-ink-3">Publishing</legend>
            <Field label="Status">
              <select name="status" defaultValue={p.status} className="input">
                <option value="publish">Published</option>
                <option value="draft">Draft</option>
              </select>
            </Field>
            <label className="check">
              <input type="checkbox" name="inStock" defaultChecked={p.inStock} /> In stock
            </label>
            <label className="check">
              <input type="checkbox" name="featured" defaultChecked={p.featured} /> Featured on the home page
            </label>
            <button className="btn btn-block">{isNew ? "Create product" : "Save changes"}</button>
          </fieldset>

          <fieldset className="space-y-4 border border-line bg-white p-5">
            <legend className="eyebrow px-2 text-ink-3">Pricing</legend>
            <Field label="Mode">
              <select name="pricingMode" defaultValue={p.pricingMode} className="input">
                <option value="quote">Price on request (quote form)</option>
                <option value="priced">Sell online (add to bag)</option>
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Price ৳">
                <input name="price" type="number" min={0} defaultValue={p.variants?.length ? "" : (p.price ?? "")} className="input" />
              </Field>
              <Field label="Was ৳">
                <input name="regularPrice" type="number" min={0} defaultValue={p.regularPrice ?? ""} className="input" />
              </Field>
            </div>
            <Field label="Variants" hint="One per line: Label | Price | in/out — e.g. 250 gm | 850 | in. Overrides the single price.">
              <textarea name="variants" defaultValue={p.variants?.map((v) => `${v.label} | ${v.price ?? ""} | ${v.inStock ? "in" : "out"}`).join("\n")} className={ta} rows={4} />
            </Field>
          </fieldset>

          <fieldset className="space-y-3 border border-line bg-white p-5">
            <legend className="eyebrow px-2 text-ink-3">Categories</legend>
            <div className="max-h-[360px] space-y-3 overflow-y-auto pr-2" data-lenis-prevent>
              {tops.map((t) => (
                <div key={t.slug}>
                  <label className="flex items-center gap-2 text-[13.5px] font-medium">
                    <input type="checkbox" name="categories" value={t.slug} defaultChecked={p.categories?.includes(t.slug)} className="accent-blue" /> {t.name}
                  </label>
                  <div className="mt-1 ml-5 grid gap-1">
                    {db.categories
                      .filter((c) => c.parent === t.slug)
                      .map((c) => (
                        <label key={c.slug} className="flex items-center gap-2 text-[13px] text-ink-2">
                          <input type="checkbox" name="categories" value={c.slug} defaultChecked={p.categories?.includes(c.slug)} className="accent-blue" /> {c.name}
                        </label>
                      ))}
                  </div>
                </div>
              ))}
            </div>
            <p className="eyebrow pt-3 text-ink-3">Machines built for</p>
            {db.segments.map((s) => (
              <label key={s.slug} className="flex items-center gap-2 text-[13.5px]">
                <input type="checkbox" name="segments" value={s.slug} defaultChecked={p.segments?.includes(s.slug)} className="accent-blue" /> {s.name}
              </label>
            ))}
          </fieldset>
        </div>
      </form>
      {!isNew && (
        <form action={deleteProduct} className="mt-10 border-t border-line pt-6">
          <input type="hidden" name="id" value={p.id} />
          <ConfirmButton message={`Delete “${p.name}” permanently? This cannot be undone.`} className="link text-[13px] text-bad">
            Delete this product permanently
          </ConfirmButton>
        </form>
      )}
    </>
  );
}
