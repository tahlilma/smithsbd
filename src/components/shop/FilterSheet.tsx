"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";

/**
 * Phones: the catalogue filters live in a bottom sheet behind a "Filter" button instead of pushing the products
 * a screen down. Facets are plain links, so picking one navigates; the sheet stays open (client state survives
 * the soft navigation) and shows the new count until the shopper taps "Show N products".
 */
export function FilterSheet({ active, total, children }: { active: number; total: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop();
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => {
      lenis?.start();
      root.style.overflow = prev;
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <>
      <button onClick={() => setOpen(true)} className="chip min-h-10 lg:hidden" aria-haspopup="dialog" aria-expanded={open}>
        <Icon name="filter" size={16} />
        Filter
        {active > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue px-1 font-mono text-[10.5px] text-white">{active}</span>}
      </button>

      <div className={`fixed inset-0 z-[95] lg:hidden ${open ? "" : "pointer-events-none"}`} inert={!open}>
        <div className={`absolute inset-0 bg-navy/45 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} aria-hidden="true" />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
          className={`absolute inset-x-0 bottom-0 flex max-h-[85dvh] flex-col bg-paper shadow-[0_-20px_60px_-20px_rgba(9,29,53,.35)] transition-transform duration-500 ease-[var(--ease-out-expo)] ${open ? "translate-y-0" : "translate-y-full"}`}
        >
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-line pl-5">
            <p className="text-[16px] font-semibold">Filter</p>
            <button onClick={() => setOpen(false)} className="flex h-14 w-14 items-center justify-center" aria-label="Close filters">
              <Icon name="close" size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-6" data-lenis-prevent>
            {children}
          </div>
          <div className="shrink-0 border-t border-line px-5 pt-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))]">
            <button onClick={() => setOpen(false)} className="btn btn-block">
              Show {total} {total === 1 ? "product" : "products"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
