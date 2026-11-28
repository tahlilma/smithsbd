import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Page() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="November 2026"
      sections={[
        ["What we collect", ["When you place an order, request a quote, book a course or send us a message we collect the details you enter: your name, phone number, email, address, company and the content of your request.", "If you create an account we also store a securely hashed password. We never see or store card details — orders are paid cash on delivery."]],
        ["How we use it", ["To deliver orders, prepare quotes, arrange service visits and training, and reply to you. We may call or WhatsApp you about your request.", "We do not sell your personal data."]],
        ["Analytics and advertising", ["We use Google Analytics 4 and the Meta Pixel to understand how the site is used and to measure our advertising. These tools set cookies in your browser. You can block them in your browser settings."]],
        ["Your basket, wishlist and compare list", ["These are saved in your own browser (local storage) so they survive a refresh. Clearing your browser data removes them."]],
        ["How long we keep it", ["Order records are kept as long as needed for accounting and warranty. Enquiries are kept for up to 24 months unless they become a customer relationship. Ask us at any time to see, correct or delete your data."]],
      ]}
    />
  );
}
