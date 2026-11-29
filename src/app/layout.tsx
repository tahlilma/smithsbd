import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

// one family (as on the original site) keeps font payload small
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-poppins", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://smithsbd.com"),
  title: { default: "Smith’s — Professional coffee equipment, beans & barista training in Bangladesh", template: "%s · Smith’s" },
  description:
    "Official distributor of Astoria, Faema, Victoria Arduino, Gaggia, Mazzer and 30 world-class coffee brands in Bangladesh. Espresso machines, grinders, roasters, beans, syrups, rental, servicing and barista training.",
  openGraph: { siteName: "Smith’s", locale: "en_US", type: "website", images: ["https://smithsbd.com/wp-content/uploads/2025/12/Astoria.jpg"] },
  icons: { icon: [{ url: "/favicon-32.png", sizes: "32x32" }, { url: "/brand/favicon-192.png", sizes: "192x192" }], apple: "/brand/favicon-192.png" },
};

// viewport-fit=cover lets fixed bars reach the screen edge; they pad themselves with env(safe-area-inset-*).
// themeColor matches the blue top bar so the phone's status bar runs into it.
export const viewport: Viewport = { themeColor: "#0d54a1", width: "device-width", initialScale: 1, viewportFit: "cover", interactiveWidget: "resizes-content" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={poppins.variable}>
      <body>{children}</body>
    </html>
  );
}
