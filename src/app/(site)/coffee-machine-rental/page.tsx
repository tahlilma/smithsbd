import type { Metadata } from "next";
import { readDB } from "@/lib/db";
import { PageHero, Checklist } from "@/components/ui";
import { LeadForm } from "@/components/forms/LeadForm";
import { CONTACT_FIELDS } from "@/lib/forms";

export const metadata: Metadata = { title: "Coffee machine rental", description: "Rent a professional Italian espresso machine with grinder for events, offices and cafés in Bangladesh. Barista hire available." };

const U = "https://smithsbd.com/wp-content/uploads/";

export default function RentalPage() {
  const db = readDB();
  const machines = db.rentalFleet.filter((f) => f.kind === "machine").map((f) => f.name);
  const grinders = db.rentalFleet.filter((f) => f.kind === "grinder").map((f) => f.name);
  return (
    <>
      <PageHero
        eyebrow="Coffee machine rental"
        title={
          <>
            A full espresso bar, <em>for as long as you need it.</em>
          </>
        }
        lede="For events, offices, hotels, conferences and trade shows. We deliver, set up and train your team — you pour."
        crumbs={[{ name: "Services", href: "/services" }, { name: "Rental" }]}
        image={U + "2022/09/269676607_10158464593232231_3058514896104575945_n-1024x686.jpg"}
      >
        <a href="#quote" className="btn">
          Get a rental quote <span className="arrow">→</span>
        </a>
        <a href="#barista-hire" className="btn btn-ghost">
          Hire a barista
        </a>
      </PageHero>

      <section className="py-20 lg:py-28" aria-labelledby="included">
        <div className="wrap grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-blue">In the box</p>
            <h2 id="included" className="display h-lg mt-3">
              Everything to <em>serve</em> on day one.
            </h2>
            <p className="lede mt-5">
              The Italian espresso machine has a steam wand, so your barista can pour proper latte art. Want it turnkey? We add cups, roasted beans, sugar, milk, syrups, sauces, chocolate and tea.
            </p>
          </div>
          <div className="grid gap-px bg-line sm:grid-cols-2 lg:col-span-7">
            {["Espresso machine", "Grinder", "Filter carriers & tamper", "Milk jugs", "Fresh-water tank", "Drain tank", "Water pump", "Knock box & cleaning kit"].map((t, i) => (
              <div key={t} className="flex items-baseline gap-4 bg-paper p-5">
                <span className="font-mono text-[11px] text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[16px]">{t}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="on-dark bg-navy py-20 lg:py-28" aria-labelledby="reqs">
        <div className="wrap">
          <p className="eyebrow text-sky">Requirements per machine</p>
          <h2 id="reqs" className="display h-lg mt-3">
            What your venue <em>needs.</em>
          </h2>
          <dl className="mt-12 grid gap-px bg-paper/15 md:grid-cols-3">
            {[
              ["Capacity", "≈150", "drinks per hour with an experienced barista"],
              ["Space", "150 × 60 cm", "a counter at least this wide and deep"],
              ["Power", "16 A / 230 V", "one separate supply — water and drain tanks included"],
            ].map(([k, v, d]) => (
              <div key={k} className="bg-navy p-8">
                <dt className="eyebrow text-paper/60">{k}</dt>
                <dd className="display mt-4 text-[52px] leading-none">{v}</dd>
                <dd className="mt-3 text-[14px] text-paper/70">{d}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 text-[14px] text-paper/70">Rental fleet: {machines.join(", ")} with {grinders.join(" or ")} grinders.</p>
        </div>
      </section>

      <section id="barista-hire" className="scroll-mt-28 py-20 lg:py-28" aria-labelledby="hire">
        <div className="wrap grid items-center gap-10 lg:grid-cols-12">
          <div className="photo aspect-[4/3] lg:col-span-6">
            <img src={U + "2026/07/Coffee-Making.jpg"} alt="Smith’s barista pouring at Coffee Festival Dhaka" loading="lazy" />
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <p className="eyebrow text-blue">Barista hire</p>
            <h2 id="hire" className="display h-lg mt-3">
              No barista? <em>Borrow ours.</em>
            </h2>
            <p className="lede mt-5">We work with a group of young, driven baristas who are genuinely passionate about coffee. Book them with a rental machine or on their own.</p>
            <div className="mt-6">
              <Checklist items={["Conferences, weddings, launches and trade shows", "Latte art and custom drink menus", "Uniformed and briefed on your brand"]} />
            </div>
          </div>
        </div>
      </section>

      <section id="quote" className="scroll-mt-28 border-t border-line bg-paper-2 py-20 lg:py-28" aria-labelledby="quote-title">
        <div className="wrap grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow text-blue">Free quotation</p>
            <h2 id="quote-title" className="display h-lg mt-3">
              Want to <em>rent?</em>
            </h2>
            <p className="lede mt-5">Tell us the date, the venue and roughly how many cups. We reply with a fixed price within one working day.</p>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <LeadForm
              type="rental"
              submit="Request rental quote"
              fields={[
                ...CONTACT_FIELDS,
                { name: "address", label: "Venue address", required: true, autoComplete: "street-address" },
                { name: "machine", label: "Espresso machine", type: "select", options: machines, required: true, half: true },
                { name: "grinder", label: "Grinder", type: "select", options: grinders, half: true },
                { name: "period", label: "Rental period", type: "radios", options: ["Daily", "Weekly", "Monthly"], required: true },
                { name: "startDate", label: "Start date", type: "date", half: true },
                { name: "cups", label: "Expected cups per day", type: "number", half: true },
                { name: "addons", label: "Add-ons", type: "checks", options: ["Professional barista", "Roasted beans", "Cups & lids", "Syrups & sauces"] },
                { name: "message", label: "Anything else?", type: "textarea" },
              ]}
            />
          </div>
        </div>
      </section>
    </>
  );
}
