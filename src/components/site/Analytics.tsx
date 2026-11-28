"use client";

import Script from "next/script";
import Link from "next/link";
import { useEffect, useState } from "react";

/** GA4 + Meta Pixel, loaded only after the visitor accepts cookies. */
export function Analytics({ ga4, pixel }: { ga4: string; pixel: string }) {
  const [consent, setConsent] = useState<"yes" | "no" | null | "unset">(null);
  useEffect(() => {
    try {
      setConsent((localStorage.getItem("smiths-consent") as "yes" | "no" | null) ?? "unset");
    } catch {
      setConsent("unset");
    }
  }, []);
  const choose = (v: "yes" | "no") => {
    try {
      localStorage.setItem("smiths-consent", v);
    } catch {}
    setConsent(v);
  };
  if (process.env.NODE_ENV !== "production" && consent !== "unset") return null;
  return (
    <>
      {consent === "yes" && process.env.NODE_ENV === "production" && (
        <>
          {ga4 && (
            <>
              <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4}`} strategy="afterInteractive" />
              <Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga4}');`}</Script>
            </>
          )}
          {pixel && (
            <Script id="meta-pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`}</Script>
          )}
        </>
      )}
      {consent === "unset" && (
        <div role="region" aria-label="Cookie consent" className="fixed right-4 bottom-[72px] left-4 z-[70] border border-line bg-paper p-4 shadow-xl sm:right-auto sm:max-w-sm lg:bottom-6 lg:left-6 lg:p-5">
          <p className="text-[12.5px] text-ink-2 lg:text-[13.5px]">
            We use cookies for analytics and to measure our ads.{" "}
            <Link href="/privacy-policy" className="link-u">
              Privacy policy
            </Link>
          </p>
          <div className="mt-3 flex gap-2">
            <button className="btn btn-sm" onClick={() => choose("yes")}>
              Accept cookies
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => choose("no")}>
              Decline
            </button>
          </div>
        </div>
      )}
    </>
  );
}
