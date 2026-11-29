"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { cartTotal, useCart, useHydrated } from "@/lib/store";
import { taka } from "@/lib/format";
import { Icon } from "@/components/Icon";

export function CartDrawer({ shipping }: { shipping: number }) {
  const { lines, open, setOpen, setQty, remove } = useCart();
  const hydrated = useHydrated();
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname, setOpen]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [setOpen]);
  if (!hydrated) return null;
  const subtotal = cartTotal(lines);
  return (
    <>
      <div className={`scrim transition-opacity duration-300 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`} onClick={() => setOpen(false)} aria-hidden="true" />
      <aside
        className={`fixed top-0 right-0 z-[85] flex h-dvh w-full max-w-[440px] flex-col bg-paper shadow-2xl transition-transform duration-500 ease-[var(--ease-out-expo)] ${open ? "translate-x-0" : "translate-x-full"}`}
        aria-label="Your bag"
        aria-hidden={!open}
        inert={!open}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <p className="display text-[30px] leading-none">Your bag</p>
          <button onClick={() => setOpen(false)} className="flex h-11 w-11 items-center justify-center" aria-label="Close bag">
            <Icon name="close" />
          </button>
        </div>
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-start justify-center gap-4 px-6">
            <p className="display text-[34px] leading-none">Nothing in here yet.</p>
            <p className="text-ink-2">Beans and brewing kit ship across Bangladesh, cash on delivery. Machines are priced on request.</p>
            <Link href="/product-category/coffee-beans" className="btn mt-2">
              Shop coffee beans <span className="arrow">→</span>
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto overscroll-contain px-6" data-lenis-prevent>
              {lines.map((l) => (
                <li key={l.key} className="flex gap-4 border-b border-line py-5">
                  <Link href={"/product/" + l.slug} className="h-20 w-20 shrink-0 bg-white">
                    {l.image && <img src={l.image} alt="" className="h-full w-full object-contain p-1.5" />}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={"/product/" + l.slug} className="block text-[14px] leading-snug hover:text-blue">
                      {l.name}
                    </Link>
                    {l.variant && <p className="mt-0.5 font-mono text-[11px] text-ink-3 uppercase">{l.variant}</p>}
                    <div className="mt-3 flex items-center justify-between">
                      <Qty value={l.qty} onChange={(q) => setQty(l.key, q)} />
                      <p className="font-mono text-[13px]">{taka(l.price * l.qty)}</p>
                    </div>
                    <button onClick={() => remove(l.key)} className="link mt-2 text-[12px] text-ink-3">
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-3 border-t border-line px-6 pt-5 pb-[calc(20px+env(safe-area-inset-bottom,0px))]">
              <div className="flex justify-between text-[14px]">
                <span className="text-ink-2">Subtotal</span>
                <span className="font-mono">{taka(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[14px]">
                <span className="text-ink-2">Delivery (flat, nationwide)</span>
                <span className="font-mono">{taka(shipping)}</span>
              </div>
              <Link href="/checkout" className="btn btn-block">
                Check out · {taka(subtotal + shipping)}
              </Link>
              <p className="text-center text-[12px] text-ink-3">Cash on delivery. No card needed.</p>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

export function Qty({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="inline-flex h-9 items-center border border-line">
      <button className="flex h-full w-9 items-center justify-center hover:bg-paper-2" onClick={() => onChange(value - 1)} aria-label="Decrease quantity">
        <Icon name="minus" size={14} />
      </button>
      <span className="w-8 text-center font-mono text-[13px]" aria-live="polite">
        {value}
      </span>
      <button className="flex h-full w-9 items-center justify-center hover:bg-paper-2" onClick={() => onChange(value + 1)} aria-label="Increase quantity">
        <Icon name="plus" size={14} />
      </button>
    </div>
  );
}
