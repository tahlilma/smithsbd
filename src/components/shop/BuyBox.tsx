"use client";

import { useEffect, useRef, useState } from "react";
import type { Variant } from "@/lib/types";
import { taka, whatsappHref } from "@/lib/format";
import { useCart, useCompare, useHydrated, useWishlist } from "@/lib/store";
import { Qty } from "@/components/site/CartDrawer";
import { LeadForm, CONTACT_FIELDS } from "@/components/forms/LeadForm";
import { Icon, WhatsAppIcon } from "@/components/Icon";

type P = {
  id: number;
  slug: string;
  name: string;
  pricingMode: "priced" | "quote";
  price: number | null;
  regularPrice: number | null;
  variants: Variant[];
  inStock: boolean;
  image: string | null;
};

export function BuyBox({ p, whatsapp, canCompare }: { p: P; whatsapp: string; canCompare: boolean }) {
  const hydrated = useHydrated();
  const add = useCart((s) => s.add);
  const wished = useWishlist((s) => s.ids.includes(p.slug));
  const toggleWish = useWishlist((s) => s.toggle);
  const compared = useCompare((s) => s.ids.includes(p.slug));
  const toggleCompare = useCompare((s) => s.toggle);
  const firstAvail = p.variants.find((v) => v.inStock && v.price) ?? p.variants[0];
  const [vid, setVid] = useState<number | null>(firstAvail?.id ?? null);
  const [qty, setQty] = useState(1);
  const [quote, setQuote] = useState(false);
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (quote && !d.open) d.showModal();
    if (!quote && d.open) d.close();
  }, [quote]);

  const v = p.variants.find((x) => x.id === vid) ?? null;
  const price = v?.price ?? p.price;
  const canBuy = p.pricingMode === "priced" && p.inStock && (!p.variants.length || (v?.inStock && v.price));

  return (
    <div className="space-y-6">
      {p.pricingMode === "priced" ? (
        <p className="font-mono text-[22px]">
          {price ? taka(price) : "—"}
          {p.regularPrice && p.price && p.regularPrice > p.price && <s className="ml-3 text-[15px] text-ink-3">{taka(p.regularPrice)}</s>}
        </p>
      ) : (
        <div className="border-l-2 border-blue pl-4">
          <p className="text-[17px] font-medium">Price on request</p>
          <p className="mt-1 text-[13.5px] text-ink-2">Import prices follow the exchange rate, so we quote on the day — usually within one working day, with installation and training included.</p>
        </div>
      )}

      {p.variants.length > 0 && (
        <fieldset>
          <legend className="eyebrow mb-3 text-ink-3">Size</legend>
          <div className="flex flex-wrap gap-2">
            {p.variants.map((x) => (
              <button
                key={x.id}
                type="button"
                onClick={() => setVid(x.id)}
                disabled={!x.inStock}
                aria-pressed={x.id === vid}
                className={`chip min-h-11 min-w-[88px] justify-center font-mono text-[12.5px] disabled:line-through disabled:opacity-40 ${x.id === vid ? "is-on" : ""}`}
              >
                {x.label}
                {x.price && <span className="count">{taka(x.price)}</span>}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {p.pricingMode === "priced" ? (
        <div className="flex flex-wrap items-center gap-3">
          <Qty value={qty} onChange={(n) => setQty(Math.max(1, Math.min(50, n)))} />
          <button
            className="btn flex-1"
            disabled={!canBuy}
            onClick={() => price && add({ productId: p.id, variantId: v?.id ?? null, slug: p.slug, name: p.name, variant: v?.label ?? null, price, image: p.image }, qty)}
          >
            {canBuy ? <>Add to bag · {taka((price ?? 0) * qty)}</> : "Sold out"}
          </button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <button className="btn" onClick={() => setQuote(true)}>
            Request a quote <span className="arrow">→</span>
          </button>
          <a className="btn btn-wa" href={whatsappHref(whatsapp, `Hi Smith’s, I’d like a price for the ${p.name}.`)} target="_blank" rel="noreferrer">
            <WhatsAppIcon size={18} /> Ask on WhatsApp
          </a>
        </div>
      )}

      <div className="flex flex-wrap gap-6 border-t border-line pt-5 text-[13px]">
        <button onClick={() => toggleWish(p.slug)} className="link flex items-center gap-2" aria-pressed={hydrated && wished}>
          <Icon name="heart" size={16} /> {hydrated && wished ? "Saved to wishlist" : "Save to wishlist"}
        </button>
        {canCompare && (
          <button onClick={() => toggleCompare(p.slug)} className="link flex items-center gap-2" aria-pressed={hydrated && compared}>
            <Icon name="compare" size={16} /> {hydrated && compared ? "In compare list" : "Compare"}
          </button>
        )}
        {p.pricingMode === "priced" && (
          <button onClick={() => setQuote(true)} className="link flex items-center gap-2">
            <Icon name="mail" size={16} /> Bulk / trade price
          </button>
        )}
      </div>

      <dialog ref={dlg} className="sheet fixed inset-y-0 right-0 left-auto h-dvh w-full max-w-[560px] overflow-y-auto" onClose={() => setQuote(false)} aria-label="Request a quote">
        <div className="p-6 sm:p-10" data-lenis-prevent>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow text-blue">Request a quote</p>
              <p className="display mt-3 text-[34px] leading-none">{p.name}</p>
            </div>
            <button onClick={() => setQuote(false)} className="flex h-11 w-11 shrink-0 items-center justify-center" aria-label="Close">
              <Icon name="close" />
            </button>
          </div>
          <p className="mt-4 text-[14px] text-ink-2">Tell us where it’s going and how many. We’ll reply with a delivered, installed price.</p>
          <div className="mt-8">
            <LeadForm
              type="product_quote"
              hidden={{ product: p.name, productUrl: "/product/" + p.slug }}
              submit="Send quote request"
              fields={[
                ...CONTACT_FIELDS,
                { name: "city", label: "Town / city", required: true, half: true, autoComplete: "address-level2" },
                { name: "quantity", label: "Quantity", type: "number", required: true, half: true },
                { name: "address", label: "Delivery address", autoComplete: "street-address" },
                { name: "message", label: "Anything else?", type: "textarea", placeholder: "Opening date, cups per day, existing equipment…" },
              ]}
            />
          </div>
        </div>
      </dialog>
    </div>
  );
}
