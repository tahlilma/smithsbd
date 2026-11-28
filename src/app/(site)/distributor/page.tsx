import type { Metadata } from "next";
import { PageHero, Checklist } from "@/components/ui";
import { LeadForm } from "@/components/forms/LeadForm";

export const metadata: Metadata = { title: "Become a distributor", description: "Become a Smith’s sub-dealer for coffee machines and grinders in Bangladesh." };

export default function DistributorPage() {
  return (
    <>
      <PageHero
        eyebrow="Become a distributor"
        title={
          <>
            Looking to expand <em>your business?</em>
          </>
        }
        lede="Smith’s supplies the coffee industry in Bangladesh — machines and grinders from a single source. Our products are in high demand, and sub-dealers get the training, stock and support they need from day one."
        crumbs={[{ name: "Distributor" }]}
      />
      <section className="py-20 lg:py-28" aria-labelledby="apply">
        <div className="wrap grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="apply" className="display h-lg">
              What partners <em>get.</em>
            </h2>
            <div className="mt-8">
              <Checklist items={["Trade pricing on machines, grinders and consumables", "Technical training and spare-parts backup", "Marketing material from our brand partners", "Leads from your region"]} />
            </div>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <LeadForm
              type="distributor"
              submit="Apply now"
              fields={[
                { name: "name", label: "Business owner name", required: true, half: true, autoComplete: "name" },
                { name: "business", label: "Business name", required: true, half: true, autoComplete: "organization" },
                { name: "phone", label: "Contact number", type: "tel", required: true, half: true, placeholder: "01601110853", autoComplete: "tel" },
                { name: "email", label: "Email address", type: "email", half: true, autoComplete: "email" },
                { name: "address", label: "Address", required: true, autoComplete: "street-address" },
                { name: "details", label: "Business details", type: "textarea", required: true, placeholder: "What you sell today, where, and to whom" },
              ]}
            />
          </div>
        </div>
      </section>
    </>
  );
}
