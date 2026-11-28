import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readDB } from "@/lib/db";
import { fmtDateTime, taka } from "@/lib/format";
import { ClearCart } from "@/components/shop/ClearCart";

export const metadata: Metadata = { title: "Order received", robots: { index: false } };

export default async function OrderReceived({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ placed?: string }> }) {
  const { id } = await params;
  const { placed } = await searchParams;
  const o = readDB().orders.find((x) => x.id === id);
  if (!o) notFound();
  return (
    <section className="wrap max-w-4xl py-14 lg:py-20">
      {placed && <ClearCart />}
      <p className="eyebrow text-blue">Order #{o.number} · {fmtDateTime(o.createdAt)}</p>
      <h1 className="display h-xl mt-4">
        Thank you, <em>{o.customer.name.split(" ")[0]}.</em>
      </h1>
      <p className="lede mt-6">We’ve received your order and will call {o.customer.phone} to confirm before it ships. Pay {taka(o.total)} in cash when it arrives.</p>
      <div className="mt-12 grid gap-10 border-t border-ink pt-8 md:grid-cols-2">
        <ul className="divide-y divide-line">
          {o.items.map((i) => (
            <li key={i.productId + ":" + i.variantId} className="flex justify-between gap-4 py-3 text-[14.5px]">
              <span>
                {i.name}
                {i.variant && <span className="ml-2 font-mono text-[11px] text-ink-3 uppercase">{i.variant}</span>} × {i.qty}
              </span>
              <span className="font-mono">{taka(i.price * i.qty)}</span>
            </li>
          ))}
          <li className="flex justify-between py-3 text-[14.5px] text-ink-2">
            <span>Delivery</span>
            <span className="font-mono">{taka(o.shipping)}</span>
          </li>
          <li className="flex justify-between py-3 text-[17px] font-medium">
            <span>Total (cash on delivery)</span>
            <span className="font-mono">{taka(o.total)}</span>
          </li>
        </ul>
        <div className="text-[14.5px]">
          <p className="eyebrow text-ink-3">Delivering to</p>
          <p className="mt-3">
            {o.customer.name}
            <br />
            {o.customer.address}
            {o.customer.area && <>, {o.customer.area}</>}
            <br />
            {o.customer.city}
          </p>
          <Link href="/shop" className="btn mt-8">
            Keep shopping <span className="arrow">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
