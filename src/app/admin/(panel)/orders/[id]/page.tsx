import Link from "next/link";
import { notFound } from "next/navigation";
import { readDB } from "@/lib/db";
import { fmtDateTime, taka, whatsappHref } from "@/lib/format";
import { updateOrder } from "../../../actions";
import { AdminHead, Pill, Saved, orderTone } from "../../ui";

const STATUSES = ["pending", "confirmed", "processing", "out_for_delivery", "delivered", "cancelled"] as const;

export default async function OrderDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { id } = await params;
  const { saved } = await searchParams;
  const o = readDB().orders.find((x) => x.id === id);
  if (!o) notFound();
  const c = o.customer;
  return (
    <>
      <p className="mb-4 text-[13px]">
        <Link href="/admin/orders" className="link">
          ← All orders
        </Link>
      </p>
      <AdminHead title={`Order #${o.number}`} sub={`Placed ${fmtDateTime(o.createdAt)} · cash on delivery`}>
        <Pill tone={orderTone[o.status]}>{o.status.replace(/_/g, " ")}</Pill>
      </AdminHead>
      <Saved show={!!saved} text="Order updated." />
      <div className="grid gap-10 xl:grid-cols-[1fr_360px]">
        <div>
          <ul className="divide-y divide-line border border-line bg-white">
            {o.items.map((i) => (
              <li key={i.productId + ":" + i.variantId} className="flex items-center gap-4 px-4 py-3 text-[14px]">
                <span className="h-12 w-12 shrink-0 bg-paper">{i.image && <img src={i.image} alt="" className="h-full w-full object-contain p-1" />}</span>
                <span className="flex-1">
                  <Link href={"/product/" + i.slug} target="_blank" className="hover:text-blue">
                    {i.name}
                  </Link>
                  {i.variant && <span className="ml-2 font-mono text-[11px] text-ink-3 uppercase">{i.variant}</span>}
                </span>
                <span className="font-mono text-[13px] text-ink-2">
                  {i.qty} × {taka(i.price)}
                </span>
                <span className="w-24 text-right font-mono">{taka(i.qty * i.price)}</span>
              </li>
            ))}
            <li className="flex justify-between px-4 py-3 text-[14px] text-ink-2">
              <span>Delivery</span>
              <span className="font-mono">{taka(o.shipping)}</span>
            </li>
            <li className="flex justify-between px-4 py-3 text-[16px] font-medium">
              <span>Total to collect</span>
              <span className="font-mono">{taka(o.total)}</span>
            </li>
          </ul>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="border border-line bg-white p-5 text-[14px]">
              <p className="eyebrow text-ink-3">Customer</p>
              <p className="mt-2 font-medium">{c.name}</p>
              <p>{c.phone}</p>
              {c.email && <p>{c.email}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                <a href={`tel:${c.phone}`} className="btn btn-sm">
                  Call
                </a>
                <a href={whatsappHref(c.phone.replace(/\D/g, "").replace(/^0/, "880"), `Hi ${c.name.split(" ")[0]}, Smith’s here to confirm your order #${o.number} (${taka(o.total)}, cash on delivery).`)} target="_blank" rel="noreferrer" className="btn btn-wa btn-sm">
                  WhatsApp
                </a>
              </div>
            </div>
            <div className="border border-line bg-white p-5 text-[14px]">
              <p className="eyebrow text-ink-3">Deliver to</p>
              <p className="mt-2">
                {c.address}
                {c.area && <>, {c.area}</>}
                <br />
                {c.city}
              </p>
              {c.notes && <p className="mt-3 border-t border-line pt-3 text-ink-2">“{c.notes}”</p>}
            </div>
          </div>
        </div>
        <div>
          <form action={updateOrder} className="space-y-4 border border-line bg-white p-5">
            <input type="hidden" name="id" value={o.id} />
            <label className="field">
              <span className="label">Status</span>
              <select name="status" defaultValue={o.status} className="input">
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </label>
            <button className="btn btn-block">Update status</button>
          </form>
          <ol className="mt-6 space-y-3 text-[13.5px]">
            {o.history.map((h) => (
              <li key={h.at} className="flex justify-between border-b border-line pb-2">
                <span>{h.status.replace(/_/g, " ")}</span>
                <span className="font-mono text-[11.5px] text-ink-3">{fmtDateTime(h.at)}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </>
  );
}
