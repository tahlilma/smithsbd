import type { Metadata } from "next";
import Link from "next/link";
import { readDB } from "@/lib/db";
import { taka } from "@/lib/format";
import { PageHero } from "@/components/ui";
import { LeadForm } from "@/components/forms/LeadForm";
import { CONTACT_FIELDS } from "@/lib/forms";

export const metadata: Metadata = { title: "Barista training in Dhaka", description: "Barista courses from ৳4,500: basic, intermediate, professional, latte art, customer service and home bartending — plus the UK-accredited CTH Level 2 Award." };

const U = "https://smithsbd.com/wp-content/uploads/";

export default function TrainingPage() {
  const db = readDB();
  const courses = db.courses.filter((c) => c.active);
  return (
    <>
      <PageHero
        eyebrow="Barista training · Gulshan, Dhaka"
        title={
          <>
            We teach coffee <em>to professionals.</em>
          </>
        }
        lede="Small, hands-on classes on commercial machines — from your first shot to bar-speed latte art. Taught by working baristas, finished with a certificate."
        crumbs={[{ name: "Training" }]}
        image={U + "2026/08/Barista-CTH.jpg"}
      >
        <a href="#book" className="btn">
          Book a course <span className="arrow">→</span>
        </a>
        <Link href="/cth" className="btn btn-ghost">
          CTH Level 2 Award
        </Link>
      </PageHero>

      <section id="courses" className="scroll-mt-28 py-20 lg:py-28" aria-labelledby="courses-title">
        <div className="wrap">
          <p className="eyebrow text-blue">Courses</p>
          <h2 id="courses-title" className="display h-lg mt-3">
            Pick your <em>level.</em>
          </h2>
          <div className="mt-12 border-t border-ink">
            {courses.map((c, i) => (
              <div key={c.slug} className="grid gap-4 border-b border-line py-7 md:grid-cols-12 md:items-baseline">
                <span className="font-mono text-[11px] text-ink-3 md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="display text-[30px] leading-none md:col-span-4">{c.title}</h3>
                <p className="text-[14.5px] text-ink-2 md:col-span-4">{c.summary}</p>
                <p className="font-mono text-[12px] text-ink-2 md:col-span-2">
                  {c.days} day{c.days > 1 ? "s" : ""} · {c.sessionHours} h sessions
                  <br />
                  {c.level}
                </p>
                <p className="display text-[28px] leading-none md:col-span-1 md:text-right">{taka(c.price)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="on-dark bg-navy py-20 lg:py-24" aria-labelledby="cth-band">
        <div className="wrap grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow text-sky">UK accredited</p>
            <h2 id="cth-band" className="display h-lg mt-3">
              Go further with the <em>{db.cth.title}.</em>
            </h2>
            <p className="lede mt-5">
              {db.cth.glh} guided learning hours, a practical assessment and an online exam. Qualification number {db.cth.qualificationNumber}.
            </p>
          </div>
          <div className="lg:col-span-4 lg:col-start-9 lg:justify-self-end">
            <Link href="/cth" className="btn btn-light">
              See the CTH course <span className="arrow">→</span>
            </Link>
          </div>
        </div>
      </section>

      <section id="book" className="scroll-mt-28 bg-paper-2 py-20 lg:py-28" aria-labelledby="book-title">
        <div className="wrap grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow text-blue">Booking</p>
            <h2 id="book-title" className="display h-lg mt-3">
              Book your <em>seat.</em>
            </h2>
            <p className="lede mt-5">Choose a course, a date and a time slot. We call to confirm your seat and payment. Groups of four or more get a private session.</p>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <LeadForm
              type="training"
              submit="Book course"
              fields={[
                ...CONTACT_FIELDS.slice(0, 3),
                { name: "course", label: "Course", type: "radios", required: true, options: courses.map((c) => `${c.title} — ${taka(c.price)}`) },
                { name: "date", label: "Preferred date", type: "date", required: true, half: true },
                { name: "slot", label: "Time slot", type: "select", required: true, options: db.timeSlots, half: true },
                { name: "people", label: "Number of people", type: "select", options: ["1", "2", "3", "4 or more"], half: true },
                { name: "address", label: "Address", half: true, autoComplete: "street-address" },
              ]}
            />
          </div>
        </div>
      </section>
    </>
  );
}
