import type { Metadata } from "next";
import { readDB } from "@/lib/db";
import { CartView } from "@/components/shop/CartView";

export const metadata: Metadata = { title: "Your bag" };

export default function CartPage() {
  return <CartView shipping={readDB().settings.shippingFlatRate} />;
}
