import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Checklist } from "@/components/ui";

export const metadata: Metadata = { title: "Services", description: "Coffee machine rental, servicing and maintenance contracts, barista hire and barista training from Smith’s, Dhaka." };

const U = "https://smithsbd.com/wp-content/uploads/";
const services = [
  {
    href: "/coffee-machine-rental",
    t: "Coffee machine rental",
    img: U + "2022/09/293054938_10158714888332231_930095760400240359_n-1024x589.jpg",
    d: "A premium Italian espresso bar for your event, café launch or office coffee corner — machine, grinder, milk jugs and water tanks included. Add roasted beans, cups, syrups and a professional barista.",
    list: ["Needs only a standard 16 A / 230 V supply", "≈150 drinks per hour per machine", "Daily, weekly or monthly terms", "Setup and team training included"],
  },
  {
    href: "/service-support",
    t: "Service & support",
    img: U + "2022/09/mg_5140-e1664093163915.jpg",
    d: "Routine maintenance, emergency repairs and technical support for every major espresso brand, from minor tune-ups to complete overhauls.",
    list: ["On-site diagnostics and repair", "Genuine spare parts and accessories", "Maintenance packages tailored to you", "Guidance and training for your team"],
  },
  {
    href: "/barista-training",
    t: "Barista training",
    img: U + "2026/08/Barista-CTH.jpg",
    d: "Hands-on courses in Dhaka, from espresso basics to the UK-accredited CTH Level 2 Award in Barista Skills.",
    list: ["Beginner to professional levels", "Real commercial equipment", "Expert instructors, small classes", "Certificates on completion"],
  },
  {
    href: "/coffee-machine-rental#barista-hire",
    t: "Barista hire",
    img: U + "2025/04/269676607_10158464593232231_3058514896104575945_n-1024x686-1-1.jpg",
    d: "Young, driven baristas who love serving coffee — for conferences, weddings, trade shows and office events.",
    list: ["Book with or without a rental machine", "Latte art on request", "Menus built with you"],
  },
];

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title={
          <>
            Equipment is the start. <em>Uptime</em> is the job.
          </>
        }
        lede="We don’t stop at selling the machine. Rent one for a weekend, keep yours running for 365 days, or train the people who use it."
        crumbs={[{ name: "Services" }]}
      />
      {services.map((s, i) => (
        <section key={s.href} className={`py-20 lg:py-28 ${i % 2 ? "bg-paper-2" : ""}`} aria-labelledby={`svc-${i}`}>
          <div className="wrap grid items-center gap-10 lg:grid-cols-12">
            <Link href={s.href} className={`group block lg:col-span-6 ${i % 2 ? "lg:order-2 lg:col-start-7" : ""}`} tabIndex={-1} aria-hidden="true">
              <div className="photo aspect-[4/3]">
                <img src={s.img} alt="" loading="lazy" />
              </div>
            </Link>
            <div className={`lg:col-span-5 ${i % 2 ? "lg:order-1" : "lg:col-start-8"}`}>
              <p className="eyebrow text-blue">0{i + 1}</p>
              <h2 id={`svc-${i}`} className="display h-lg mt-3">
                {s.t}
              </h2>
              <p className="lede mt-5">{s.d}</p>
              <div className="mt-6">
                <Checklist items={s.list} />
              </div>
              <Link href={s.href} className="btn mt-8">
                Explore {s.t.toLowerCase()} <span className="arrow">→</span>
              </Link>
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
