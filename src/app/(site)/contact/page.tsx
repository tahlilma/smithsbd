import type { Metadata } from "next";
import { readDB } from "@/lib/db";
import { Crumbs } from "@/components/ui";
import { LeadForm } from "@/components/forms/LeadForm";
import { CONTACT_FIELDS } from "@/lib/forms";
import { Icon, WhatsAppIcon } from "@/components/Icon";
import { whatsappHref } from "@/lib/format";

export const metadata: Metadata = { title: "Contact", description: "Visit the Smith’s showroom in Gulshan-1, Dhaka, call +880 1601-110853 or message us on WhatsApp for coffee machine prices, service and training." };

export default function ContactPage() {
  const s = readDB().settings;
  return (
    <>
      <section className="border-b border-line">
        <div className="wrap grid gap-14 pt-8 pb-20 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Crumbs items={[{ name: "Contact" }]} />
            <p className="eyebrow mt-12 text-blue" data-enter>
              Contact
            </p>
            <h1 className="display h-xl mt-4" data-enter style={{ ["--d" as string]: "0.25s" }}>
              Have a question? <em>Ask a human.</em>
            </h1>
            <p className="lede mt-6" data-enter style={{ ["--d" as string]: "0.4s" }}>
              Advice on machines, prices, accessories and training — from the team that installs and services them. We reply within one working day.
            </p>
            <ul className="mt-10 space-y-5 border-t border-line pt-6 text-[15px]">
              <li className="flex gap-4">
                <Icon name="pin" className="mt-0.5 shrink-0 text-blue" />
                <a href={s.mapUrl} target="_blank" rel="noreferrer" className="link">
                  {s.address}
                </a>
              </li>
              <li className="flex gap-4">
                <Icon name="clock" className="mt-0.5 shrink-0 text-blue" />
                {s.hours}
              </li>
              <li className="flex gap-4">
                <Icon name="phone" className="mt-0.5 shrink-0 text-blue" />
                <a href={`tel:${s.phoneHref}`} className="link">
                  {s.phone}
                </a>
              </li>
              <li className="flex gap-4">
                <Icon name="mail" className="mt-0.5 shrink-0 text-blue" />
                <a href={`mailto:${s.email}`} className="link">
                  {s.email}
                </a>
              </li>
            </ul>
            <a href={whatsappHref(s.whatsappNumber, s.whatsappMessage)} target="_blank" rel="noreferrer" className="btn btn-wa mt-8">
              <WhatsAppIcon size={18} /> Message us on WhatsApp
            </a>
          </div>
          <div id="form" className="scroll-mt-28 lg:col-span-6 lg:col-start-7 lg:pt-24">
            <LeadForm
              type="contact"
              submit="Send message"
              fields={[...CONTACT_FIELDS, { name: "subject", label: "Subject", placeholder: "e.g. Price for a two-group machine" }, { name: "message", label: "Your message", type: "textarea", required: true }]}
            />
          </div>
        </div>
      </section>
      <section aria-label="Map">
        <iframe src={s.mapEmbed} title="Smith’s showroom on Google Maps" className="block h-[460px] w-full grayscale-[0.4]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      </section>
    </>
  );
}
