import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Delivery & returns" };

export default function Page() {
  return (
    <LegalPage
      title="Delivery & returns"
      updated="November 2026"
      sections={[
        ["Delivery", ["Online orders ship anywhere in Bangladesh for a flat delivery fee shown at checkout. Dhaka orders usually arrive in 1–3 working days; elsewhere allow 3–5.", "Machines and grinders are delivered and installed by our technicians on a scheduled date agreed when you order."]],
        ["Cash on delivery", ["Pay the courier in cash when your order arrives. Please check the parcel before paying."]],
        ["Returns", ["Unopened coffee, syrups and accessories can be returned within 7 days of delivery. Opened food products cannot be returned unless faulty.", "If anything arrives damaged or wrong, call or WhatsApp us within 48 hours with a photo and we’ll replace it."]],
        ["Warranty", ["Equipment warranties follow the manufacturer’s terms and are serviced locally by Smith’s. Keep your invoice as proof of purchase."]],
      ]}
    />
  );
}
