"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A maker's logo at an optically even size. Logos come in every shape — long wordmarks (Mazzer, Faema),
 * stacked marks (XLVI), crests (Gaggia) — so a fixed height makes some shout and others vanish.
 * Height scales with 1/√aspect, which keeps every mark at roughly the same visual area.
 *
 * tone: "white" for dark grounds, "ink" for a single-colour mark on light, "raw" for the logo's own colours.
 */
export function MakerLogo({
  src,
  alt,
  h = 22,
  max = 150,
  tone = "white",
  className = "",
}: {
  src: string;
  alt: string;
  /** height of a 4:1 logo, in px */
  h?: number;
  /** widest any logo may get, in px */
  max?: number;
  tone?: "white" | "ink" | "raw";
  className?: string;
}) {
  const ref = useRef<HTMLImageElement>(null);
  const [ar, setAr] = useState<number | null>(null);
  const measure = () => {
    const i = ref.current;
    if (i && i.naturalWidth && i.naturalHeight) setAr(i.naturalWidth / i.naturalHeight);
  };
  // the image can finish loading before hydration attaches onLoad
  useEffect(() => {
    if (ref.current?.complete) measure();
  }, [src]);

  let height = h;
  let width: number | undefined;
  if (ar) {
    height = Math.min(h * 1.55, Math.max(h * 0.62, h * Math.sqrt(4 / ar)));
    width = height * ar;
    if (width > max) {
      width = max;
      height = max / ar;
    }
  }
  const filter = tone === "white" ? "brightness-0 invert" : tone === "ink" ? "brightness-0" : "";
  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      onLoad={measure}
      decoding="async"
      style={{ height, width }}
      className={`max-w-none object-contain transition-opacity duration-300 ${ar ? "" : "opacity-0"} ${filter} ${className}`}
    />
  );
}
