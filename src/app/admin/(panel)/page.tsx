import Link from "next/link";
import { readDB } from "@/lib/db";
import { LEAD_LABEL } from "@/lib/forms";
import { fmtDateTime, taka } from "@/lib/format";
import { AdminHead, Pill, leadTone, orderTone } from "./ui";

export default function Dashboard() {
  const db = readDB();
  const week = Date.now() - 7 * 864e5;
  const leads7 = db.leads.filter((l) => +new Date(l.createdAt) > week);
  const openLeads = db.leads.filter((l) => l.status === "new" || l.status === "contacted");
  const stale = db.leads.filter((l) => l.status === "new" && Date.now() - +new Date(l.createdAt) > 864e5);
  const liveOrders = db.orders.filter((o) => o.status !== "cancelled");
  const revenue = liveOrders.reduce((s, o) => s + o.total, 0);
  const oos = db.products.filter((p) => !p.inStock && p.status === "publish");
  const byType = Object.entries(LEAD_LABEL).map(([k, v]) => [v, leads7.filter((l) => l.type === k).length] as const);
  const kpis: [string, string, string?][] = [
    ["New leads · 7 days", String(leads7.length), "/admin/leads"],
    ["Open leads", String(openLeads.length), "/admin/leads?status=new"],
    ["Orders awaiting confirmation", String(db.orders.filter((o) => o.status === "pending").length), "/admin/orders?status=pending"],
    ["Order value (all time)", taka(revenue), "/admin/orders"],
    ["Published products", String(db.products.filter((p) => p.status === "publish").length), "/admin/products"],
    ["Out of stock", String(oos.length), "/admin/products?stock=out"],
  ];
  return (
    <>
      <AdminHead title="Dashboard" sub={`Smith’s store · ${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}`} />
      {stale.length > 0 && (
        <p className="mb-6 border-l-2 border-warn bg-white px-4 py-3 text-[14px]">
          {stale.length} new lead{stale.length > 1 ? "s are" : " is"} more than 24 hours old.{" "}
          <Link href="/admin/leads?status=new" className="link-u">
            Reply now
          </Link>
        </p>
      )}
      <div className="grid gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map(([l, v, h]) => (
          <Link key={l} href={h ?? "#"} className="bg-white p-5 transition-colors hover:bg-paper">
            <p className="eyebrow text-ink-3">{l}</p>
            <p className="display mt-3 text-[44px] leading-none">{v}</p>
          </Link>
        ))}
      </div>

      <div className="mt-10 grid gap-10 xl:grid-cols-2">
        <section>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-[17px] font-medium">Latest leads</h2>
            <Link href="/admin/leads" className="link text-[13px]">
              All leads →
            </Link>
          </div>
          <ul className="divide-y divide-line border border-line bg-white">
            {db.leads.slice(0, 8).map((l) => (
              <li key={l.id}>
                <Link href={`/admin/leads/${l.id}`} className="flex items-center gap-3 px-4 py-3 text-[13.5px] hover:bg-paper">
                  <Pill tone={leadTone[l.status]}>{l.status}</Pill>
                  <span className="min-w-0 flex-1 truncate">
                    <span className="font-medium">{l.name}</span> · {LEAD_LABEL[l.type]}
                    {l.fields.product && <> · {l.fields.product}</>}
                  </span>
                  <span className="font-mono text-[11.5px] text-ink-3">{fmtDateTime(l.createdAt)}</span>
                </Link>
              </li>
            ))}
            {db.leads.length === 0 && <li className="px-4 py-6 text-[14px] text-ink-2">No leads yet. Form submissions from the site land here.</li>}
          </ul>
          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1 text-[13px] sm:grid-cols-3">
            {byType.map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-line py-1.5">
                <dt className="text-ink-2">{k}</dt>
                <dd className="font-mono">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-[17px] font-medium">Latest orders</h2>
            <Link href="/admin/orders" className="link text-[13px]">
              All orders →
            </Link>
          </div>
          <ul className="divide-y divide-line border border-line bg-white">
            {db.orders.slice(0, 8).map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="flex items-center gap-3 px-4 py-3 text-[13.5px] hover:bg-paper">
                  <Pill tone={orderTone[o.status]}>{o.status.replace(/_/g, " ")}</Pill>
                  <span className="min-w-0 flex-1 truncate">
                    <span className="font-mono">#{o.number}</span> · {o.customer.name} · {o.customer.city}
                  </span>
                  <span className="font-mono">{taka(o.total)}</span>
                </Link>
              </li>
            ))}
            {db.orders.length === 0 && <li className="px-4 py-6 text-[14px] text-ink-2">No orders yet.</li>}
          </ul>
          {oos.length > 0 && (
            <>
              <h2 className="mt-8 mb-3 text-[17px] font-medium">Out of stock ({oos.length})</h2>
              <p className="text-[13.5px] text-ink-2">
                {oos
                  .slice(0, 12)
                  .map((p) => p.name)
                  .join(" · ")}
                {oos.length > 12 && " …"}
              </p>
            </>
          )}
        </section>
      </div>
    </>
  );
}
