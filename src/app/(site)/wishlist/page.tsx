import type { Metadata } from "next";
import { Crumbs } from "@/components/ui";
import { WishlistView } from "@/components/shop/SavedLists";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };

export default function WishlistPage() {
  return (
    <section className="wrap py-10 lg:py-16">
      <Crumbs items={[{ name: "Wishlist" }]} />
      <h1 className="display h-xl mt-10 mb-12">Saved for later</h1>
      <WishlistView />
    </section>
  );
}
