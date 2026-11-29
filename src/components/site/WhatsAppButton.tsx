"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { WhatsAppIcon } from "@/components/Icon";
import { whatsappHref } from "@/lib/format";

/** The prefilled WhatsApp message; on a product page it names the product. */
export function useWhatsAppText(message: string) {
  const pathname = usePathname();
  const [text, setText] = useState(message);
  useEffect(() => {
    if (pathname.startsWith("/product/")) {
      const title = document.querySelector("h1")?.textContent?.trim();
      setText(title ? `Hi Smith’s, I’d like a price for the ${title}.` : message);
    } else setText(message);
  }, [pathname, message]);
  return text;
}

/** Floating WhatsApp chat on desktop. On phones it lives in the bottom tab bar instead, so it never covers content. */
export function WhatsAppButton({ number, message }: { number: string; message: string }) {
  const text = useWhatsAppText(message);
  return (
    <a
      href={whatsappHref(number, text)}
      target="_blank"
      rel="noreferrer"
      className="group fixed right-6 bottom-6 z-[60] hidden h-14 items-center gap-0 overflow-hidden bg-[#1f9d55] text-white shadow-[0_12px_30px_-10px_rgba(0,0,0,.45)] transition-transform duration-300 hover:-translate-y-0.5 lg:flex"
      aria-label="Chat with Smith’s on WhatsApp"
    >
      <span className="flex h-14 w-14 items-center justify-center">
        <WhatsAppIcon size={26} />
      </span>
      <span className="max-w-0 overflow-hidden pr-0 text-[13px] font-medium whitespace-nowrap transition-[max-width,padding] duration-500 ease-[var(--ease-out-expo)] group-hover:max-w-[200px] group-hover:pr-5">
        Need help? Chat with us
      </span>
    </a>
  );
}
