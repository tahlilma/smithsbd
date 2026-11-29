import Link from "next/link";
import { Logo } from "@/components/Logo";
import type { Settings } from "@/lib/types";

/** White footer like the original: logo + socials, About / Services / Shop / Help columns, contact details. */
export function Footer({ settings: s, categories }: { settings: Settings; categories: { name: string; href: string }[] }) {
  const cols: [string, [string, string][]][] = [
    ["Shop", categories.slice(0, 7).map((c) => [c.href, c.name] as [string, string])],
    [
      "Services",
      [
        ["/coffee-machine-rental", "Coffee machine rental"],
        ["/service-support", "Service & support"],
        ["/coffee-machine-rental#barista-hire", "Barista hire"],
        ["/barista-training", "Barista training"],
        ["/cth", "CTH Level 2 Award"],
        ["/distributor", "Become a distributor"],
      ],
    ],
    [
      "About us",
      [
        ["/about-us", "Our company"],
        ["/events", "Events"],
        ["/blog", "Journal"],
        ["/contact", "Contact us"],
        ["/my-account", "My account"],
        ["/shipping-returns", "Delivery & returns"],
        ["/terms", "Terms of sale"],
        ["/privacy-policy", "Privacy policy"],
      ],
    ],
  ];
  return (
    <footer className="border-t border-line bg-paper">
      <div className="wrap grid gap-10 py-12 sm:gap-12 sm:py-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo height="56px" />
          <p className="mt-5 max-w-xs text-[14px] text-ink-2">{s.tagline} Coffee equipment, beans and know-how — under one roof.</p>
          <div className="mt-6 flex gap-2">
            {[
              [s.facebook, "Facebook", "M14 8h3V4h-3c-2.8 0-4 1.7-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8.5c0-.3.2-.5.5-.5z"],
              [s.instagram, "Instagram", "M12 7.5A4.5 4.5 0 1 0 12 16.5 4.5 4.5 0 0 0 12 7.5zm0 7.4a2.9 2.9 0 1 1 0-5.8 2.9 2.9 0 0 1 0 5.8zM16.8 6a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zM12 3c-2.4 0-2.7 0-3.7.1C5.6 3.2 3.2 5.6 3.1 8.3 3 9.3 3 9.6 3 12s0 2.7.1 3.7c.1 2.7 2.5 5.1 5.2 5.2 1 .1 1.3.1 3.7.1s2.7 0 3.7-.1c2.7-.1 5.1-2.5 5.2-5.2.1-1 .1-1.3.1-3.7s0-2.7-.1-3.7c-.1-2.7-2.5-5.1-5.2-5.2C14.7 3 14.4 3 12 3z"],
            ].map(([href, label, d]) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="flex h-10 w-10 items-center justify-center bg-paper-2 text-navy transition-colors hover:bg-blue hover:text-white">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d={d} />
                </svg>
              </a>
            ))}
          </div>
        </div>
        {/* phones: link columns fold into accordions so the footer isn't a page of its own */}
        <div className="-mt-2 border-t border-line sm:hidden">
          {cols.map(([title, links]) => (
            <details key={title} className="group border-b border-line">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-[15px] font-medium text-navy">
                {title}
                <span className="text-[20px] leading-none text-ink-3 transition-transform duration-300 group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <ul className="space-y-1 pb-5 text-[15px] text-ink-2">
                {links.map(([h, t]) => (
                  <li key={h + t}>
                    <Link href={h} className="flex min-h-10 items-center">
                      {t}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
          <address className="space-y-1 pt-6 text-[14.5px] not-italic text-ink-2">
            <a href={s.mapUrl} target="_blank" rel="noreferrer" className="block py-1.5">
              {s.address}
            </a>
            <a href={`tel:${s.phoneHref}`} className="block py-1.5 font-medium text-navy">
              {s.phone}
            </a>
            <a href={`mailto:${s.email}`} className="block py-1.5">
              {s.email}
            </a>
            <p className="py-1.5">{s.hours}</p>
          </address>
        </div>
        <div className="hidden grid-cols-2 gap-8 sm:grid sm:grid-cols-4 lg:col-span-8">
          {cols.map(([title, links]) => (
            <div key={title}>
              <p className="eyebrow mb-4 text-navy">{title}</p>
              <ul className="space-y-2 text-[14px] text-ink-2">
                {links.map(([h, t]) => (
                  <li key={h + t}>
                    <Link href={h} className="link hover:text-blue">
                      {t}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <p className="eyebrow mb-4 text-navy">Contact information</p>
            <address className="space-y-2 text-[14px] not-italic text-ink-2">
              <a href={s.mapUrl} target="_blank" rel="noreferrer" className="link block hover:text-blue">
                {s.address}
              </a>
              <a href={`mailto:${s.email}`} className="link block hover:text-blue">
                {s.email}
              </a>
              <a href={`tel:${s.phoneHref}`} className="link block hover:text-blue">
                {s.phone}
              </a>
              <p>{s.hours}</p>
            </address>
          </div>
        </div>
      </div>
      {/* on phones the navy bar runs on under the tab bar, so the page doesn't end in a white strip */}
      <div className="bg-navy pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))] text-white/70 lg:pb-0">
        <div className="wrap flex flex-col gap-2 py-4 text-[12.5px] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Smith’s. All rights reserved.</p>
          <p>A HoReCa solutions provider to the F&amp;B industry · Gulshan-1, Dhaka</p>
        </div>
      </div>
    </footer>
  );
}
