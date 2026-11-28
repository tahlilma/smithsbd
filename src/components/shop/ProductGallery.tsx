"use client";

import { useEffect, useRef, useState } from "react";
import type { ProductImage } from "@/lib/types";
import { Icon } from "@/components/Icon";

export function ProductGallery({ images, name, badge }: { images: ProductImage[]; name: string; badge?: string | null }) {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(false);
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (zoom && !d.open) d.showModal();
    if (!zoom && d.open) d.close();
  }, [zoom]);
  const img = images[i];
  if (!img) return <div className="aspect-square bg-white" />;
  return (
    <div className={`grid gap-3 ${images.length > 1 ? "lg:grid-cols-[72px_1fr]" : ""}`}>
      {images.length > 1 && (
        <ul className="no-bar order-2 flex gap-2 overflow-x-auto lg:order-1 lg:flex-col" aria-label="Product images">
          {images.map((m, n) => (
            <li key={m.src} className="shrink-0">
              <button
                onClick={() => setI(n)}
                className={`block h-[72px] w-[72px] border bg-white transition-colors ${n === i ? "border-ink" : "border-transparent hover:border-line"}`}
                aria-label={`Show image ${n + 1} of ${images.length}`}
                aria-pressed={n === i}
              >
                <img src={m.thumb} alt="" className="h-full w-full object-contain p-1.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <button
        className="group relative order-1 block aspect-square cursor-zoom-in overflow-hidden bg-white lg:order-2"
        onClick={() => setZoom(true)}
        aria-label={`Enlarge image of ${name}`}
      >
        <img key={img.src} src={img.src} srcSet={img.srcset} sizes="(min-width:1024px) 55vw, 100vw" alt={img.alt} className="h-full w-full object-contain p-[7%] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.03]" data-enter style={{ ["--d" as string]: "0s" }} />
        {badge && <span className="badge absolute top-4 left-4">{badge}</span>}
        <span className="absolute right-4 bottom-4 flex h-10 w-10 items-center justify-center bg-paper/80 opacity-0 transition-opacity group-hover:opacity-100">
          <Icon name="plus" />
        </span>
      </button>
      <dialog ref={dlg} className="sheet fixed inset-0 h-dvh w-screen bg-white" onClose={() => setZoom(false)} aria-label={`${name} images`}>
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between p-4">
            <p className="font-mono text-[12px]">
              {i + 1} / {images.length}
            </p>
            <button onClick={() => setZoom(false)} className="flex h-11 w-11 items-center justify-center" aria-label="Close">
              <Icon name="close" />
            </button>
          </div>
          <div className="relative flex-1">
            <img src={img.src} alt={img.alt} className="absolute inset-0 h-full w-full object-contain p-6" />
            {images.length > 1 && (
              <>
                <button className="btn btn-ghost absolute top-1/2 left-4 -translate-y-1/2" onClick={() => setI((i - 1 + images.length) % images.length)} aria-label="Previous image">
                  ←
                </button>
                <button className="btn btn-ghost absolute top-1/2 right-4 -translate-y-1/2" onClick={() => setI((i + 1) % images.length)} aria-label="Next image">
                  →
                </button>
              </>
            )}
          </div>
        </div>
      </dialog>
    </div>
  );
}
