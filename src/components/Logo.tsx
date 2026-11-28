/**
 * The real Smith's wordmark (public/brand/smiths-logo-white.png, from smithsbd.com), recoloured with CSS masks:
 * letters, the "i" and the star each get their own colour layer.
 */
const SRC = "/brand/smiths-logo-white.png";
const RATIO = 1300 / 572;

const layer = (color: string, clip?: string): React.CSSProperties => ({
  position: "absolute",
  inset: 0,
  backgroundColor: color,
  WebkitMaskImage: `url(${SRC})`,
  maskImage: `url(${SRC})`,
  WebkitMaskSize: "100% 100%",
  maskSize: "100% 100%",
  WebkitMaskRepeat: "no-repeat",
  maskRepeat: "no-repeat",
  clipPath: clip,
});

// measured on the artwork: the "i" spans 36.2–54.4% of the width, the star 76–88% × 10–36%
const I_CLIP = "inset(0 45.6% 0 36.2%)";
const STAR_CLIP = "inset(10% 12% 64% 76%)";

export function Logo({ light = false, className = "", height = "1em" }: { light?: boolean; className?: string; height?: string }) {
  const ink = light ? "#f4efe6" : "#091d35";
  const accent = light ? "#8fc3ea" : "#0d54a1";
  const star = light ? "#c9d1da" : "#0d54a1";
  return (
    <span
      role="img"
      aria-label="Smith's"
      className={`relative inline-block align-middle ${className}`}
      style={{ height, aspectRatio: String(RATIO) }}
    >
      <span style={layer(ink, `polygon(0 0, 36.2% 0, 36.2% 100%, 54.4% 100%, 54.4% 0, 76% 0, 76% 36%, 88% 36%, 88% 0, 100% 0, 100% 100%, 0 100%)`)} />
      <span style={layer(accent, I_CLIP)} />
      <span style={layer(star, STAR_CLIP)} />
    </span>
  );
}

/** The blue "i" mark on its own (favicon-style), for small UI spots. */
export function IGlyph({ className = "" }: { className?: string }) {
  return <img src="/brand/favicon-192.png" alt="" className={className} />;
}
