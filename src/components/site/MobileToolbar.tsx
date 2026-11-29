"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, WhatsAppIcon } from "@/components/Icon";
import { cartCount, useCart, useHydrated, useWishlist } from "@/lib/store";
import { whatsappHref } from "@/lib/format";
import { useWhatsAppText } from "./WhatsAppButton";

/** Phone tab bar: shop, wishlist, WhatsApp (centre), bag, account. Sits above the home indicator. */
export function MobileToolbar({ number, message }: { number: string; message: string }) {
  const hydrated = useHydrated();
  const pathname = usePathname();
  const lines = useCart((s) => s.lines);
  const setOpen = useCart((s) => s.setOpen);
  const wish = useWishlist((s) => s.ids.length);
  const text = useWhatsAppText(message);
  const bag = hydrated ? cartCount(lines) : 0;
  const wished = hydrated ? wish : 0;

  const on = (...prefixes: string[]) => prefixes.some((p) => pathname === p || pathname.startsWith(p + "/"));
  const item = (active: boolean, tone = active ? "text-blue" : "text-ink-2") =>
    `relative flex h-14 flex-1 flex-col items-center justify-center gap-1 text-[10.5px] font-medium transition-[color,transform] duration-150 active:scale-95 ${tone}`;
  const badge = (n: number) =>
    n > 0 && (
      <span className="absolute top-1.5 left-1/2 ml-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue px-1 font-mono text-[9.5px] leading-none text-white" aria-hidden="true">
        {n > 99 ? "99+" : n}
      </span>
    );

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-[55] border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom,0px)] backdrop-blur-md lg:hidden"
      aria-label="Quick links"
    >
      <div className="flex items-stretch px-[env(safe-area-inset-left,0px)]">
        <Link href="/shop" className={item(on("/shop", "/product-category", "/product", "/brand"))} aria-current={on("/shop") ? "page" : undefined}>
          <Icon name="grid" size={19} />
          Shop
        </Link>
        <Link href="/wishlist" className={item(on("/wishlist"))} aria-label={`Wishlist${wished ? `, ${wished} saved` : ""}`}>
          <Icon name="heart" size={19} />
          Wishlist
          {badge(wished)}
        </Link>
        <a href={whatsappHref(number, text)} target="_blank" rel="noreferrer" className={item(false, "text-[#1f9d55]")} aria-label="Chat with Smith’s on WhatsApp">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1f9d55] text-white">
            <WhatsAppIcon size={16} />
          </span>
          Chat
        </a>
        <button onClick={() => setOpen(true)} className={item(false)} aria-label={`Bag${bag ? `, ${bag} items` : ""}`}>
          <Icon name="bag" size={19} />
          Bag
          {badge(bag)}
        </button>
        <Link href="/my-account" className={item(on("/my-account"))}>
          <Icon name="user" size={19} />
          Account
        </Link>
      </div>
    </nav>
  );
}
