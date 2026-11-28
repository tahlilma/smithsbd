import Link from "next/link";
import { readDB } from "@/lib/db";
import { taka } from "@/lib/format";
import { quickProduct } from "../../actions";
import { AdminHead, Filters, Pill, Saved, Table } from "../ui";

export const metadata = { title: "Products" };

type SP = { q?: string; cat?: string; stock?: string; mode?: string; status?: string; deleted?: string };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const db = readDB();
  let list = db.products;
  if (sp.q) list = list.filter((p) => p.name.toLowerCase().includes(sp.q!.toLowerCase()) || p.slug.includes(sp.q!.toLowerCase()));
  if (sp.cat) list = list.filter((p) => p.categories.includes(sp.cat!));
  if (sp.stock === "out") list = list.filter((p) => !p.inStock);
  if (sp.mode) list = list.filter((p) => p.pricingMode === sp.mode);
  if (sp.status) list = list.filter((p) => p.status === sp.status);
  const back = "/admin/products?" + new URLSearchParams(Object.entries(sp).filter(([k, v]) => v && k !== "deleted") as [string, string][]);
  const tops = db.categories.filter((c) => !c.parent);
  return (
    <>
      <AdminHead title="Products" sub={`${db.products.length} products · ${db.products.filter((p) => p.pricingMode === "priced").length} sold online · the rest quote-only`}>
        <Link href="/admin/products/new" className="btn btn-sm">
          New product
        </Link>
      </AdminHead>
      <Saved show={!!sp.deleted} text="Product deleted." />
      <form className="mb-4 flex gap-2">
        {Object.entries(sp)
          .filter(([k, v]) => v && k !== "q" && k !== "deleted")
          .map(([k, v]) => (
            <input key={k} type="hidden" name={k} value={v} />
          ))}
        <label htmlFor="pq" className="sr-only">
          Search products
        </label>
        <input id="pq" name="q" defaultValue={sp.q} placeholder="Search products…" className="input !min-h-10 max-w-sm" />
        <button className="btn btn-sm">Search</button>
      </form>
      <Filters
        base="/admin/products"
        params={{ ...sp, deleted: undefined }}
        groups={[
          { key: "cat", options: [["", "All categories"], ...tops.map((c) => [c.slug, c.name] as [string, string])] },
          { key: "mode", options: [["", "Any pricing"], ["priced", "Sold online"], ["quote", "Quote only"]] },
          { key: "stock", options: [["", "Any stock"], ["out", "Out of stock"]] },
          { key: "status", options: [["", "Any status"], ["publish", "Published"], ["draft", "Draft"]] },
        ]}
      />
      <Table head={["", "Product", "Pricing", "Stock", "Featured", "Status"]}>
        {list.map((p) => (
          <tr key={p.id} className="hover:bg-paper">
            <td className="w-14 px-4 py-2">
              <span className="block h-10 w-10 bg-paper">{p.images[0] && <img src={p.images[0].thumb} alt="" className="h-full w-full object-contain p-0.5" loading="lazy" />}</span>
            </td>
            <td className="px-4 py-2">
              <Link href={`/admin/products/${p.id}`} className="font-medium hover:text-blue">
                {p.name}
              </Link>
              <span className="block font-mono text-[11px] text-ink-3">/{p.slug}</span>
            </td>
            <td className="px-4 py-2 font-mono text-[12.5px] whitespace-nowrap">{p.pricingMode === "priced" && p.price ? (p.variants.length ? "from " : "") + taka(p.price) : <span className="text-ink-3">Quote</span>}</td>
            {(["inStock", "featured", "status"] as const).map((f) => (
              <td key={f} className="px-4 py-2">
                <form action={quickProduct}>
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="field" value={f} />
                  <input type="hidden" name="back" value={back} />
                  <button title="Toggle">
                    {f === "inStock" ? (
                      <Pill tone={p.inStock ? "ok" : "bad"}>{p.inStock ? "In stock" : "Out"}</Pill>
                    ) : f === "featured" ? (
                      <Pill tone={p.featured ? "blue" : "muted"}>{p.featured ? "Featured" : "—"}</Pill>
                    ) : (
                      <Pill tone={p.status === "publish" ? "muted" : "warn"}>{p.status === "publish" ? "Live" : "Draft"}</Pill>
                    )}
                  </button>
                </form>
              </td>
            ))}
          </tr>
        ))}
      </Table>
    </>
  );
}
