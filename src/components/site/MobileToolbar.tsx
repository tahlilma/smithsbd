"use client";

import Link from "next/link";
import { Icon } from "@/components/Icon";
import { cartCount, useCart, useHydrated, useWishlist } from "@/lib/store";

export function MobileToolbar() {
  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  const setOpen = useCart((s) => s.setOpen);
  const wish = useWishlist((s) => s.ids.length);
  const item = "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium";
  return (
    <nav className="fixed inset-x-0 bottom-0 z-[55] flex border-t border-line bg-paper/95 backdrop-blur-md lg:hidden" aria-label="Quick links">
      <Link href="/shop" className={item}>
        <Icon name="grid" size={19} /> Shop
      </Link>
      <Link href="/wishlist" className={item}>
        <Icon name="heart" size={19} /> Wishlist{hydrated && wish ? ` (${wish})` : ""}
      </Link>
      <button onClick={() => setOpen(true)} className={item}>
        <Icon name="bag" size={19} /> Bag{hydrated && lines.length ? ` (${cartCount(lines)})` : ""}
      </button>
      <Link href="/my-account" className={item}>
        <Icon name="user" size={19} /> Account
      </Link>
    </nav>
  );
}
