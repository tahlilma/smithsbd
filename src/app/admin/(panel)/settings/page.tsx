import { readDB } from "@/lib/db";
import { saveSettings } from "../../actions";
import { AdminHead, Field, Saved } from "../ui";

export const metadata = { title: "Site settings" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const db = readDB();
  const s = db.settings;
  const text = (k: keyof typeof s, label: string, hint?: string, wide = false) => (
    <Field key={k} label={label} hint={hint} wide={wide}>
      <input name={k} defaultValue={String(s[k])} className="input" />
    </Field>
  );
  return (
    <>
      <AdminHead title="Site settings" sub="Contact details, top bar, WhatsApp, delivery and home page numbers." />
      <Saved show={!!saved} text="Settings saved — the storefront updates immediately." />
      <form action={saveSettings} className="space-y-8">
        <fieldset className="grid gap-5 border border-line bg-white p-5 md:grid-cols-2">
          <legend className="eyebrow px-2 text-ink-3">Company & contact</legend>
          {text("companyName", "Company name")}
          {text("tagline", "Tagline")}
          {text("topBar", "Top bar message", "Shown before the phone number on every page.", true)}
          {text("phone", "Phone (display)")}
          {text("phoneHref", "Phone (dial format)", "e.g. +8801601110853")}
          {text("eventsPhone", "Events hotline")}
          {text("email", "Email")}
          {text("address", "Address", undefined, true)}
          {text("hours", "Opening hours")}
          {text("mapUrl", "Google Maps link")}
          {text("mapEmbed", "Google Maps embed URL", undefined, true)}
          {text("facebook", "Facebook URL")}
          {text("instagram", "Instagram URL")}
        </fieldset>
        <fieldset className="grid gap-5 border border-line bg-white p-5 md:grid-cols-2">
          <legend className="eyebrow px-2 text-ink-3">WhatsApp, delivery & tracking</legend>
          {text("whatsappNumber", "WhatsApp number", "Digits only with country code, e.g. 8801601110853")}
          {text("whatsappMessage", "Default WhatsApp message")}
          <Field label="Flat delivery fee ৳">
            <input name="shippingFlatRate" type="number" min={0} defaultValue={s.shippingFlatRate} className="input" />
          </Field>
          <Field label="Free delivery over ৳" hint="0 turns free delivery off.">
            <input name="freeShippingOver" type="number" min={0} defaultValue={s.freeShippingOver} className="input" />
          </Field>
          <label className="check">
            <input type="checkbox" name="codEnabled" defaultChecked={s.codEnabled} /> Cash on delivery enabled
          </label>
          <div />
          {text("ga4", "Google Analytics 4 ID")}
          {text("metaPixel", "Meta Pixel ID")}
        </fieldset>
        <fieldset className="grid gap-5 border border-line bg-white p-5 md:grid-cols-3">
          <legend className="eyebrow px-2 text-ink-3">Lists</legend>
          <Field label="Stats counters" hint="value | suffix | label">
            <textarea name="stats" defaultValue={db.stats.map((x) => `${x.value} | ${x.suffix} | ${x.label}`).join("\n")} className="input font-mono !text-[12.5px]" rows={6} />
          </Field>
          <Field label="Client logos" hint="name | logo URL">
            <textarea name="partners" defaultValue={db.partners.map((x) => `${x.name} | ${x.logo}`).join("\n")} className="input font-mono !text-[12.5px]" rows={6} />
          </Field>
          <Field label="Rental fleet" hint="name | machine or grinder">
            <textarea name="fleet" defaultValue={db.rentalFleet.map((x) => `${x.name} | ${x.kind}`).join("\n")} className="input font-mono !text-[12.5px]" rows={6} />
          </Field>
        </fieldset>
        <button className="btn">Save settings</button>
      </form>
    </>
  );
}
