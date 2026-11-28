"use client";

import Link from "next/link";
import { cartTotal, useCart, useHydrated } from "@/lib/store";
import { taka } from "@/lib/format";
import { Qty } from "@/components/site/CartDrawer";
import { Crumbs } from "@/components/ui";

export function CartView({ shipping }: { shipping: number }) {
  const hydrated = useHydrated();
  const { lines, setQty, remove } = useCart();
  const subtotal = cartTotal(lines);
  return (
    <section className="wrap py-10 lg:py-16">
      <Crumbs items={[{ name: "Bag" }]} />
      <h1 className="display h-xl mt-10">Your bag</h1>
      {!hydrated ? null : lines.length === 0 ? (
        <div className="mt-10 border-t border-line pt-10">
          <p className="lede">Your bag is empty. Beans and brewing kit can be ordered online; equipment is priced on request.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/product-category/coffee-beans" className="btn">
              Shop coffee beans <span className="arrow">→</span>
            </Link>
            <Link href="/shop" className="btn btn-ghost">
              Browse the range
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid gap-12 lg:grid-cols-12">
          <ul className="border-t border-ink lg:col-span-8">
            {lines.map((l) => (
              <li key={l.key} className="grid grid-cols-[88px_1fr] gap-5 border-b border-line py-6 sm:grid-cols-[110px_1fr_auto]">
                <Link href={"/product/" + l.slug} className="aspect-square bg-white">
                  {l.image && <img src={l.image} alt="" className="h-full w-full object-contain p-2" />}
                </Link>
                <div>
                  <Link href={"/product/" + l.slug} className="text-[16px] hover:text-blue">
                    {l.name}
                  </Link>
                  {l.variant && <p className="mt-1 font-mono text-[11.5px] text-ink-3 uppercase">{l.variant}</p>}
                  <p className="mt-1 font-mono text-[12.5px] text-ink-2">{taka(l.price)} each</p>
                  <div className="mt-4 flex items-center gap-5">
                    <Qty value={l.qty} onChange={(n) => setQty(l.key, n)} />
                    <button className="link text-[12.5px] text-ink-3" onClick={() => remove(l.key)}>
                      Remove
                    </button>
                  </div>
                </div>
                <p className="col-start-2 font-mono text-[14px] sm:col-start-3 sm:text-right">{taka(l.price * l.qty)}</p>
              </li>
            ))}
          </ul>
          <aside className="h-fit bg-white p-6 lg:col-span-4">
            <p className="eyebrow text-ink-3">Summary</p>
            <dl className="mt-4 space-y-3 text-[14.5px]">
              <div className="flex justify-between">
                <dt className="text-ink-2">Subtotal</dt>
                <dd className="font-mono">{taka(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-2">Delivery</dt>
                <dd className="font-mono">{taka(shipping)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-[17px] font-medium">
                <dt>Total</dt>
                <dd className="font-mono">{taka(subtotal + shipping)}</dd>
              </div>
            </dl>
            <Link href="/checkout" className="btn btn-block mt-6">
              Check out <span className="arrow">→</span>
            </Link>
            <p className="mt-3 text-center text-[12.5px] text-ink-3">Cash on delivery across Bangladesh.</p>
          </aside>
        </div>
      )}
    </section>
  );
}
