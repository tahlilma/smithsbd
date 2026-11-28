"use client";

import Link from "next/link";
import { useActionState } from "react";
import { placeOrder, type CheckoutState } from "@/app/actions";
import { cartTotal, useCart, useHydrated } from "@/lib/store";
import { taka } from "@/lib/format";
import { Crumbs } from "@/components/ui";

const DIVISIONS = ["Dhaka", "Chattogram", "Sylhet", "Khulna", "Rajshahi", "Barishal", "Rangpur", "Mymensingh"];

export function CheckoutForm({ shipping }: { shipping: number }) {
  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, { ok: false });
  const subtotal = cartTotal(lines);
  const err = (n: string) => state.errors?.[n];

  if (hydrated && lines.length === 0) {
    return (
      <section className="wrap py-16">
        <h1 className="display h-xl">Nothing to check out.</h1>
        <Link href="/shop" className="btn mt-8">
          Back to the shop
        </Link>
      </section>
    );
  }

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, half = true) => (
    <div className={`field ${half ? "col-span-2 sm:col-span-1" : "col-span-2"}`}>
      <label htmlFor={"co-" + name}>
        {label}
        {props.required && <span className="text-blue"> *</span>}
      </label>
      <input id={"co-" + name} name={name} className="input" aria-invalid={err(name) ? true : undefined} aria-describedby={err(name) ? `co-${name}-e` : undefined} {...props} />
      {err(name) && (
        <p id={`co-${name}-e`} className="field-error">
          {err(name)}
        </p>
      )}
    </div>
  );

  return (
    <section className="wrap py-10 lg:py-16">
      <Crumbs items={[{ name: "Bag", href: "/cart" }, { name: "Checkout" }]} />
      <h1 className="display h-xl mt-10">Checkout</h1>
      <form action={action} className="mt-10 grid gap-12 lg:grid-cols-12" noValidate>
        <input type="hidden" name="cart" value={JSON.stringify(lines.map((l) => ({ productId: l.productId, variantId: l.variantId, qty: l.qty })))} />
        <div className="lg:col-span-7">
          <p className="eyebrow text-blue">Delivery details</p>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5">
            {field("name", "Full name", { required: true, autoComplete: "name" })}
            {field("phone", "Mobile number", { required: true, type: "tel", placeholder: "01XXXXXXXXX", autoComplete: "tel", inputMode: "tel" })}
            {field("email", "Email (for the receipt)", { type: "email", autoComplete: "email" }, false)}
            {field("address", "Street address", { required: true, autoComplete: "street-address" }, false)}
            {field("area", "Area / thana", { autoComplete: "address-level3" })}
            <div className="field col-span-2 sm:col-span-1">
              <label htmlFor="co-city">
                Division<span className="text-blue"> *</span>
              </label>
              <select id="co-city" name="city" className="input" defaultValue="Dhaka" aria-invalid={err("city") ? true : undefined}>
                {DIVISIONS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div className="field col-span-2">
              <label htmlFor="co-notes">Order notes</label>
              <textarea id="co-notes" name="notes" className="input !min-h-24" placeholder="Landmark, delivery time, grind preference…" />
            </div>
          </div>
          <p className="eyebrow mt-10 text-blue">Payment</p>
          <label className="check mt-4">
            <input type="radio" name="payment" value="cod" defaultChecked />
            <span>
              <span className="font-medium">Cash on delivery</span>
              <span className="block text-[13px] text-ink-2">Pay the courier when your order arrives. We call to confirm before dispatch.</span>
            </span>
          </label>
        </div>

        <aside className="h-fit bg-white p-6 lg:sticky lg:top-28 lg:col-span-5">
          <p className="eyebrow text-ink-3">Your order</p>
          <ul className="mt-4 divide-y divide-line">
            {hydrated &&
              lines.map((l) => (
                <li key={l.key} className="flex gap-3 py-3">
                  <span className="relative h-14 w-14 shrink-0 bg-paper">
                    {l.image && <img src={l.image} alt="" className="h-full w-full object-contain p-1" />}
                    <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center bg-ink px-1 font-mono text-[10px] text-white">{l.qty}</span>
                  </span>
                  <span className="min-w-0 flex-1 text-[13.5px]">
                    {l.name}
                    {l.variant && <span className="block font-mono text-[11px] text-ink-3 uppercase">{l.variant}</span>}
                  </span>
                  <span className="font-mono text-[13px]">{taka(l.price * l.qty)}</span>
                </li>
              ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-line pt-4 text-[14px]">
            <div className="flex justify-between">
              <dt className="text-ink-2">Subtotal</dt>
              <dd className="font-mono">{taka(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-2">Delivery</dt>
              <dd className="font-mono">{taka(shipping)}</dd>
            </div>
            <div className="flex justify-between pt-2 text-[18px] font-medium">
              <dt>Total</dt>
              <dd className="font-mono">{taka(subtotal + shipping)}</dd>
            </div>
          </dl>
          <button className="btn btn-block mt-6" disabled={pending || !hydrated}>
            {pending ? "Placing order…" : `Place order · ${taka(subtotal + shipping)}`}
          </button>
          {state.message && (
            <p className="field-error mt-3" role="alert">
              {state.message}
            </p>
          )}
          <p className="mt-3 text-[12px] text-ink-3">
            By ordering you agree to our{" "}
            <Link href="/terms" className="link-u">
              terms of sale
            </Link>
            .
          </p>
        </aside>
      </form>
    </section>
  );
}
