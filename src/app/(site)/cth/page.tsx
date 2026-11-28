import type { Metadata } from "next";
import { readDB } from "@/lib/db";
import { Crumbs } from "@/components/ui";
import { LeadForm } from "@/components/forms/LeadForm";
import { CONTACT_FIELDS } from "@/lib/forms";

export const metadata: Metadata = {
  title: "CTH Level 2 Award in Barista Skills",
  description: "Study the UK-accredited CTH Level 2 Award in Barista Skills (610/0242/2) in Dhaka with Smith’s: 25 guided learning hours, practical assessment and online exam.",
};

const faqs: [string, string][] = [
  ["What is the CTH Level 2 Award in Barista Skills?", "A Level 2 qualification that develops practical coffee-making and hospitality skills for professional barista roles."],
  ["How much learning time is included?", "25 guided learning hours and 40 hours total qualification time."],
  ["What is the minimum age?", "16."],
  ["Do I need IELTS?", "Where English is not your first language, IELTS 4.5 or an equivalent standard is required."],
  ["How will I be assessed?", "One practical assessment and one official online multiple-choice test."],
  ["What score is required for the MCQ?", "At least 75%."],
  ["What grades are available?", "Pass, Merit and Distinction."],
  ["Which careers does it support?", "Professional barista, café or specialty coffee shop assistant, coffee shop team member or leader, and hotel or restaurant beverage roles."],
];

const modules: [string, string][] = [
  ["Coffee knowledge", "History, origins, brewing methods, extraction and storage."],
  ["Espresso & grinder skills", "Machine operation, grinder handling, calibration and optimisation."],
  ["Beverage preparation", "Prepare and serve coffee-based hot and cold drinks."],
  ["Milk skills & presentation", "Texturing, frothing technique and presentation."],
  ["Equipment care & hygiene", "Cleaning procedures, care and routine maintenance."],
  ["Customer service & teamwork", "Professional service and working well on a busy bar."],
];

export default function CTHPage() {
  const { cth } = readDB();
  return (
    <>
      <section className="on-dark bg-navy">
        <div className="wrap grid gap-10 pt-8 pb-16 lg:grid-cols-12 lg:items-end lg:pb-24">
          <div className="lg:col-span-7">
            <div className="[&_*]:!text-paper/60">
              <Crumbs items={[{ name: "Training", href: "/barista-training" }, { name: "CTH Level 2" }]} />
            </div>
            <p className="eyebrow mt-12 text-sky" data-enter>
              Official CTH qualification
            </p>
            <h1 className="display h-xl mt-4" data-enter style={{ ["--d" as string]: "0.25s" }}>
              CTH Level 2 Award in <em>Barista Skills</em>
            </h1>
            <p className="lede mt-6" data-enter style={{ ["--d" as string]: "0.4s" }}>
              Build professional barista skills for the coffee and hospitality industry: equipment, beverages, milk, presentation, service and teamwork.
            </p>
            <div className="mt-8 flex flex-wrap gap-3" data-enter style={{ ["--d" as string]: "0.5s" }}>
              <a href="#sign-up" className="btn btn-light">
                Sign up for the course <span className="arrow">→</span>
              </a>
              <a href="#details" className="btn btn-ghost">
                Course details
              </a>
            </div>
          </div>
          <div className="photo aspect-[4/5] lg:col-span-4 lg:col-start-9" data-enter style={{ ["--d" as string]: "0.3s" }}>
            <img src={cth.image} alt="Barista training class at Smith’s" />
          </div>
        </div>
        <dl className="wrap grid grid-cols-2 gap-px border-t border-paper/15 bg-paper/15 sm:grid-cols-5">
          {[
            [cth.level, "UK qualification"],
            [String(cth.credits), "Credits"],
            [cth.glh + " h", "Guided learning"],
            [cth.tqt + " h", "Total qualification time"],
            [cth.qualificationNumber, "Qualification number"],
          ].map(([v, l]) => (
            <div key={l} className="bg-navy py-8 pr-4">
              <dd className="display text-[clamp(28px,3vw,44px)] leading-none">{v}</dd>
              <dt className="eyebrow mt-3 text-paper/55">{l}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="py-20 lg:py-28" aria-labelledby="who">
        <div className="wrap">
          <p className="eyebrow text-blue">Is it right for you?</p>
          <h2 id="who" className="display h-lg mt-3">
            Built for four kinds of <em>learner.</em>
          </h2>
          <div className="mt-12 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Aspiring baristas", "Start building the skills professional bar work demands."],
              ["Hospitality staff", "Café, restaurant and hotel teams levelling up."],
              ["Students & career starters", "A recognised first step into coffee and hospitality."],
              ["Coffee enthusiasts", "Go beyond home brewing with professional technique."],
            ].map(([t, d]) => (
              <div key={t} className="bg-paper p-7">
                <h3 className="display text-[28px] leading-none">{t}</h3>
                <p className="mt-3 text-[14.5px] text-ink-2">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="details" className="scroll-mt-28 bg-paper-2 py-20 lg:py-28" aria-labelledby="learn">
        <div className="wrap">
          <p className="eyebrow text-blue">What you will learn</p>
          <h2 id="learn" className="display h-lg mt-3">
            From fundamentals to <em>professional excellence.</em>
          </h2>
          <ol className="mt-12 grid gap-x-10 border-t border-ink md:grid-cols-2">
            {modules.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[56px_1fr] border-b border-line py-6">
                <span className="display text-[34px] leading-none text-blue">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-[17px] font-medium">{t}</h3>
                  <p className="mt-1 text-[14.5px] text-ink-2">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-20 lg:py-28" aria-labelledby="faq">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow text-blue">FAQ</p>
            <h2 id="faq" className="display h-lg mt-3">
              Everything you <em>need to know.</em>
            </h2>
          </div>
          <div className="border-t border-ink lg:col-span-8">
            {faqs.map(([q, a]) => (
              <details key={q} className="group border-b border-line">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 text-[16px] font-medium">
                  {q}
                  <span className="text-[22px] font-light transition-transform duration-300 group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="pb-6 text-[15px] text-ink-2">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="sign-up" className="scroll-mt-28 on-dark bg-espresso py-20 lg:py-28" aria-labelledby="signup-title">
        <div className="wrap grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-sky">Enrolment</p>
            <h2 id="signup-title" className="display h-lg mt-3">
              Sign up for the <em>CTH Level 2.</em>
            </h2>
            <p className="lede mt-5">Leave your details and our training team will contact you with dates, fees and the enrolment steps.</p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <LeadForm type="cth" dark submit="Sign me up" fields={CONTACT_FIELDS.slice(0, 3)} />
          </div>
        </div>
      </section>
    </>
  );
}
