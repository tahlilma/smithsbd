import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { LeadForm } from "@/components/forms/LeadForm";
import { CONTACT_FIELDS } from "@/lib/forms";

export const metadata: Metadata = { title: "Service & support", description: "Annual and preventive maintenance contracts, repairs and technical backup for espresso machines and grinders across Bangladesh." };

const U = "https://smithsbd.com/wp-content/uploads/";
const plans = [
  {
    k: "AMC",
    t: "Annual Maintenance Contract",
    img: U + "2022/09/coffee-machine-repairing-service-500x500-1.jpg",
    d: "Nominal charges for 365 days of service backup to global standards. Planned, analytics-based inspections by trained technicians limit breakdowns and protect uptime — and save money over a year of reactive repairs.",
  },
  {
    k: "PMC",
    t: "Preventive Maintenance Contract",
    img: U + "2022/09/preventive-1024x576.jpg",
    d: "Runs alongside your warranty: scheduled visits, periodic inspections and staff training. Any breakdown or malfunction found inside the warranty period is repaired free.",
  },
  {
    k: "TECH",
    t: "Technical backup",
    img: U + "2022/09/coffee-machine-servicing-e1664093655366-1024x786.jpg",
    d: "Company-trained technicians covering almost every region of the country, at the lowest cost you’ll find after comparing — for installation, troubleshooting and emergency repairs.",
  },
];

export default function ServicePage() {
  return (
    <>
      <PageHero
        eyebrow="Service & support"
        title={
          <>
            Brew like always. <em>We’ll mind the machine.</em>
          </>
        }
        lede="Owning one of our machines comes with a team that keeps it running. Routine maintenance, emergency repairs, genuine parts and extended warranties for every major espresso brand."
        crumbs={[{ name: "Services", href: "/services" }, { name: "Service & support" }]}
        image={U + "2022/09/mg_5140-e1664093163915.jpg"}
      >
        <a href="#quote" className="btn">
          Book a service <span className="arrow">→</span>
        </a>
      </PageHero>

      <section className="py-20 lg:py-28" aria-labelledby="plans">
        <div className="wrap">
          <p className="eyebrow text-blue">Plans</p>
          <h2 id="plans" className="display h-lg mt-3">
            Three ways to <em>stay up.</em>
          </h2>
          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {plans.map((p) => (
              <article key={p.k} className="flex flex-col">
                <div className="photo aspect-[4/3]">
                  <img src={p.img} alt="" loading="lazy" />
                </div>
                <p className="eyebrow mt-5 text-blue">{p.k}</p>
                <h3 className="display mt-2 text-[32px] leading-none">{p.t}</h3>
                <p className="mt-3 text-[14.5px] text-ink-2">{p.d}</p>
                <a href="#quote" className="link mt-5 self-start text-[13.5px] font-medium text-blue">
                  Request a quote →
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="quote" className="scroll-mt-28 border-t border-line bg-paper-2 py-20 lg:py-28" aria-labelledby="quote-title">
        <div className="wrap grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow text-blue">Free, no-obligation quote</p>
            <h2 id="quote-title" className="display h-lg mt-3">
              Need your machine <em>serviced?</em>
            </h2>
            <p className="lede mt-5">Give us the make and model and what’s going on. For a breakdown, WhatsApp a photo or video — it speeds up diagnosis.</p>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <LeadForm
              type="service"
              submit="Request service"
              fields={[
                ...CONTACT_FIELDS,
                { name: "address", label: "Address", required: true, autoComplete: "street-address" },
                { name: "serviceType", label: "Service type", type: "select", required: true, options: ["Annual Maintenance Contract (AMC)", "Preventive Maintenance Contract (PMC)", "Technical backup", "Repair / breakdown", "Installation", "Other"] },
                { name: "brand", label: "Machine brand", half: true, placeholder: "e.g. Astoria" },
                { name: "model", label: "Model / serial", half: true },
                { name: "message", label: "Describe the service you need", type: "textarea", required: true },
              ]}
            />
          </div>
        </div>
      </section>
    </>
  );
}
