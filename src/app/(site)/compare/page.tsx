import type { Metadata } from "next";
import { Crumbs } from "@/components/ui";
import { CompareView } from "@/components/shop/SavedLists";

export const metadata: Metadata = { title: "Compare", robots: { index: false } };

export default function ComparePage() {
  return (
    <section className="wrap py-10 lg:py-16">
      <Crumbs items={[{ name: "Compare" }]} />
      <h1 className="display h-xl mt-10 mb-12">Side by side</h1>
      <CompareView />
    </section>
  );
}
