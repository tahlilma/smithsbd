import type { Metadata } from "next";
import Link from "next/link";
import { readDB } from "@/lib/db";
import { Counter } from "@/components/Counter";
import { Checklist } from "@/components/ui";
import { Crumbs } from "@/components/ui";

export const metadata: Metadata = { title: "About Smith’s", description: "Smith’s is a HoReCa solutions partner for Bangladesh — coffee equipment, café setups, engineering support and barista training since day one." };

const U = "https://smithsbd.com/wp-content/uploads/";

export default function AboutPage() {
  const db = readDB();
  return (
    <>
      <section className="border-b border-line">
        <div className="wrap pt-8 pb-16 lg:pb-24">
          <Crumbs items={[{ name: "About" }]} />
          <p className="eyebrow mt-12 text-blue" data-enter>
            We are Smith’s
          </p>
          <h1 className="display h-xxl mt-4 max-w-[14ch]" data-enter style={{ ["--d" as string]: "0.25s" }}>
            Partners in every <em>coffee journey.</em>
          </h1>
          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            <p className="lede lg:col-span-5 lg:col-start-8" data-enter style={{ ["--d" as string]: "0.4s" }}>
              We make premium coffee equipment and café solutions accessible across Bangladesh — from espresso machines and grinders to complete café setups — with expert guidance and support that lasts as long as the machine.
            </p>
          </div>
        </div>
        <div className="photo aspect-[21/9] w-full">
          <img src={U + "2026/07/523971268_1244615040794539_2028915416563781235_n-1-e1782897838458-1300x736.avif"} alt="The Smith’s team at work" />
        </div>
      </section>

      <section className="py-20 lg:py-32" aria-labelledby="story">
        <div className="wrap grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="photo aspect-[4/5] lg:sticky lg:top-28">
              <img src={U + "2025/12/Samit-Bin-Salam-Smiths-800x800.jpg"} alt="Samit Bin Salam, founder and managing director of Smith’s" loading="lazy" />
            </div>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <p className="eyebrow text-blue">Founder’s story</p>
            <h2 id="story" className="display h-lg mt-3">
              Why shouldn’t Dhaka have <em>the world’s standard?</em>
            </h2>
            <div className="prose-smiths mt-8 text-[16.5px]">
              <p>
                Smith’s began with a straightforward but ambitious question: why shouldn’t hotels, restaurants and cafés in Bangladesh enjoy the same standards of coffee and kitchen engineering found in the best operations around the world? What started as a personal passion for coffee equipment and café operations grew into a mission to elevate the whole HoReCa landscape — front and back of house.
              </p>
              <p>
                In the early years our focus was simple: help create better coffee. We worked with early adopters, importing professional espresso machines, grinders and brewing tools, and training baristas to serve cups that could stand beside those from any global city. As more cafés opened and guests expected more, it became clear that great coffee alone was not enough — the whole operation needed the same thought, reliability and design.
              </p>
              <p>
                That realisation turned Smith’s from a coffee specialist into a complete HoReCa solutions partner: concept and workflow planning, equipment from leading global brands, full installation and commissioning, and ongoing engineering support and preventive maintenance.
              </p>
              <p>
                Behind every project is a simple belief: technology and hospitality should work seamlessly together. Whether it’s a boutique café serving its first flat white, a hotel upgrading its all-day dining or a chain rolling out new branches, Smith’s aims to be the quiet partner in the background — making sure the equipment runs, the team is trained and the guest experience feels effortless.
              </p>
            </div>
            <figure className="mt-10 border-t border-line pt-6">
              <blockquote className="display text-[clamp(26px,2.6vw,36px)] leading-tight">
                “Quality, consistency and trust in every cup, every plate and every service moment.”
              </blockquote>
              <figcaption className="mt-4 text-[14px] text-ink-2">
                <span className="font-medium text-ink">Samit Bin Salam</span>, MEng (Hons) UK — Founder &amp; Managing Director
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="on-dark bg-navy py-20 lg:py-28" aria-labelledby="why">
        <div className="wrap grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-sky">Why Smith’s</p>
            <h2 id="why" className="display h-lg mt-3">
              From roasting to pouring, <em>under one roof.</em>
            </h2>
            <p className="lede mt-5">Micro to commercial roasting, grinding, brewing and training. Imported machines from premium brands, installed and supported by our own technicians, with training by award-winning baristas.</p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <Checklist dark items={["Fast, responsive technical support", "Flexible rental plans", "Solutions sized for businesses of any scale", "A commitment to quality you can hold us to"]} />
            <div className="mt-10 grid gap-px bg-paper/15 sm:grid-cols-2">
              {[
                ["/coffee-machine-rental", "Coffee machine rental"],
                ["/service-support", "Service & support"],
                ["/coffee-machine-rental#barista-hire", "Barista hire"],
                ["/barista-training", "Barista training"],
              ].map(([h, t]) => (
                <Link key={h} href={h} className="group flex items-center justify-between bg-navy p-5">
                  <span className="text-[15px] group-hover:text-sky">{t}</span>
                  <span className="transition-transform group-hover:translate-x-1">→</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-28" aria-labelledby="numbers">
        <div className="wrap">
          <h2 id="numbers" className="sr-only">
            Smith’s in numbers
          </h2>
          <dl className="grid grid-cols-2 gap-y-10 lg:grid-cols-4">
            {db.stats.map((s) => (
              <div key={s.label}>
                <dd className="display text-[clamp(56px,7vw,104px)] leading-none">
                  <Counter value={s.value} suffix={s.suffix} />
                </dd>
                <dt className="mt-3 max-w-[22ch] text-[14px] text-ink-2">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
