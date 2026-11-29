"use client";

import { createElement, useEffect, useRef, useState } from "react";

/**
 * Letter-by-letter rise. `mode="load"` plays once on mount; `mode="view"` plays when it enters the viewport.
 * Words are kept whole so lines wrap naturally; *text* segments render in the italic accent.
 */
export function Split({
  text,
  as = "h2",
  className = "",
  mode = "view",
  delay = 0,
  id,
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  mode?: "load" | "view";
  delay?: number;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setIn] = useState(false);
  useEffect(() => {
    if (mode === "load") {
      const t = requestAnimationFrame(() => setIn(true));
      return () => cancelAnimationFrame(t);
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setIn(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mode]);

  let i = 0;
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  const children = parts.map((part, pi) => {
    const italic = part.startsWith("*");
    const words = (italic ? part.slice(1, -1) : part).split(/(\s+)/);
    return (
      <span key={pi} className={italic ? "italic-accent" : undefined}>
        {words.map((w, wi) =>
          /^\s+$/.test(w) ? (
            " "
          ) : (
            <span key={wi} className="w">
              {[...w].map((ch, ci) => (
                <span key={ci} className="ch" style={{ ["--i" as string]: i++ }}>
                  {ch}
                </span>
              ))}
            </span>
          ),
        )}
      </span>
    );
  });
  return createElement(
    as,
    { ref, id, className: `split ${inView ? "is-in" : ""} ${className}`, style: { ["--d" as string]: `${delay}ms` }, "aria-label": text.replace(/\*/g, "") },
    <span aria-hidden="true">{children}</span>,
  );
}
