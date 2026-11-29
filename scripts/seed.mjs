// Builds data/db.json from the smithsbd.com WordPress export in research/raw.
// Run: npm run seed   (overwrites data/db.json and data/db.seed.json — leads, orders and customers are reset)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const raw = path.resolve(here, "../research/raw");
const out = path.resolve(here, "../data/db.json");
const load = (f) => JSON.parse(fs.readFileSync(path.join(raw, f), "utf8"));

const U = "https://smithsbd.com/wp-content/uploads/";
const decode = (s = "") =>
  s
    .replace(/&#0?38;|&amp;/g, "&")
    .replace(/&#8211;/g, "–")
    .replace(/&#8212;/g, "—")
    .replace(/&#8217;|&rsquo;/g, "’")
    .replace(/&#8216;/g, "‘")
    .replace(/&#8220;|&#8221;|&quot;/g, '"')
    .replace(/&#8243;/g, "″")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#8230;/g, "…");

function clean(html = "") {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\s(on\w+|style|class|id|data-[\w-]+|width|height|srcset|sizes|decoding|loading|fetchpriority)="[^"]*"/gi, "")
    .replace(/<\/?(span|div|section|font)[^>]*>/gi, (m) => (m.startsWith("</div") ? "\n" : ""))
    .replace(/<img([^>]*?)>/gi, (m, a) => `<img${a} loading="lazy">`)
    .replace(/<p>\s*(&nbsp;)?\s*<\/p>/gi, "")
    .replace(/\n{2,}/g, "\n")
    .trim();
}
const text = (html = "") => decode(html.replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n").replace(/<[^>]+>/g, "")).replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();

const products = load("store_products.json");
const cats = load("product_cat.json");
const storeCats = load("store_cats.json");
const variations = load("variations.json");
const pages = load("pages.json");
const posts = load("posts.json");

// ---------- brands ----------
const brandDefs = [
  ["astoria", "Astoria", "Italy", ["astoria"], "2025/12/Astoria.jpg"],
  ["victoria-arduino", "Victoria Arduino", "Italy", ["victoria-arduino", "victoria-arduino-coffee-grinders"], "2025/12/Victoria-Arduino.jpg"],
  ["faema", "Faema", "Italy", ["faema-coffee-machines", "faema-coffee-grinders"], "2025/12/Faema.jpg"],
  ["gaggia", "Gaggia", "Italy", ["gaggia"], "2025/12/Gaggia.jpg"],
  ["cime", "Cime", "Italy", ["cime"], null],
  ["rocket", "Rocket Espresso", "Italy", ["rocket-coffee-machines"], null],
  ["dg-lab", "DG Lab", "Italy", ["dg-lab-machines"], null],
  ["xlvi", "XLVI", "Italy", ["xlvi"], null],
  ["rok", "ROK", "United Kingdom", ["rok"], "2025/12/ROK.jpg"],
  ["dr-coffee", "Dr. Coffee", "China", ["dr-coffee"], null],
  ["jetinno", "Jetinno", "China", ["jetinno"], null],
  ["gemilai", "Gemilai", "China", ["gemilai-coffee-machines", "gemilai-coffee-grinders"], null],
  ["mazzer", "Mazzer", "Italy", ["mazzer-grinders"], "2025/12/Mazzer.jpg"],
  ["fiorenzato", "Fiorenzato", "Italy", ["fiorenzato-coffee-grinders"], "2025/12/Fiorenzato.jpg"],
  ["malkonig", "Mahlkönig", "Germany", ["malkonig"], null],
  ["ceado", "Ceado", "Italy", ["ceado-coffee-grinders"], null],
  ["otto", "Otto", "Italy", ["otto-coffee-grinders"], null],
  ["wpm", "WPM", "Hong Kong", ["wpm-coffee-grinders"], null],
  ["kaleido", "Kaleido", "China", ["kaleido-sniper-m1-series", "kaleido-sniper-m2-series", "kaleido-sniper-m6-series", "kaleido-sniper-m10-series"], null],
  ["jtc", "JTC", "Hong Kong", ["blenders"], "2025/12/JTC.jpg"],
  ["davinci-gourmet", "DaVinci Gourmet", "United States", ["davinci-gourmet", "syrups", "sauces", "real-fruit-mixes", "new-products"], "2025/12/Davinci-2.jpg"],
  ["catcher-gourmet", "Catcher Gourmet", "Taiwan", ["catcher-gourmet", "powder", "sauce"], null],
];
const extraBanners = [
  ["Slayer", "2025/12/slyer.jpg"],
  ["Conti", "2025/12/conti.jpg"],
  ["Mey Café", "2025/12/Mey-cafe.jpg"],
];
const brandByCat = {};
for (const [slug, , , catSlugs] of brandDefs) for (const c of catSlugs) if (!brandByCat[c]) brandByCat[c] = slug;

// ---------- categories ----------
const DROP = new Set(["on-sale", "uncategorized", "beverage-blends", "essential-intense-series", "coffee-accessories-2", "coffee-brewing-equipment"]);
const byId = Object.fromEntries(cats.map((c) => [c.id, c]));
const storeImg = Object.fromEntries(storeCats.map((c) => [c.slug, c.image?.src ?? null]));
const rename = { "cafe-furniture": "Café Furniture", "cafe-tools-accessories": "Café Tools & Accessories", syrups: "Syrups", sauces: "Sauces", "real-fruit-mixes": "Real Fruit Mixes", "new-products": "New", malkonig: "Mahlkönig", wpm: "WPM", rok: "ROK" };
const heroImages = {
  "coffee-machines": U + "2025/12/Astoria.jpg",
  "coffee-grinders": U + "2025/12/Mazzer.jpg",
  "coffee-beans": U + "2026/01/Coffee-Beans.jpg",
  "sauces-syrups-powders": U + "2025/12/Davinci-2.jpg",
  "cafe-tools-accessories": U + "2025/12/JTC.jpg",
};
const topOrder = ["coffee-machines", "coffee-grinders", "coffee-beans", "coffee-roasters", "sauces-syrups-powders", "cafe-tools-accessories", "coffee-brewers", "printing-packaging"];
const categories = cats
  .filter((c) => !DROP.has(c.slug))
  .map((c) => ({
    slug: c.slug,
    name: rename[c.slug] ?? decode(c.name).replace(/^(SYRUPS|SAUCES)$/, (m) => m[0] + m.slice(1).toLowerCase()),
    parent: c.parent ? byId[c.parent]?.slug ?? null : null,
    description: text(c.description),
    image: storeImg[c.slug] ?? null,
    heroImage: heroImages[c.slug] ?? null,
    order: topOrder.indexOf(c.slug) >= 0 ? topOrder.indexOf(c.slug) : 50,
    showInMenu: true,
  }))
  .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
const catSlugs = new Set(categories.map((c) => c.slug));

// ---------- segments ----------
const segmentBrands = {
  commercial: ["astoria", "cime", "dg-lab", "faema", "victoria-arduino", "xlvi", "rocket"],
  "office-coffee": ["dr-coffee", "jetinno"],
  "home-prosumer": ["gaggia", "gemilai", "jetinno", "rocket", "rok"],
  manual: ["rok"],
};

// ---------- products ----------
const specGroup = (n) =>
  /height|width|depth|weight/i.test(n) ? "Dimensions & Weight" : /voltage|power/i.test(n) ? "Electrical & Power" : "Performance & Capacity";
const STAR = ["Aroma", "Balance", "Sweetness", "Acidity", "Body"];
const seen = new Set();
const out_products = [];
for (const p of products) {
  if (p.slug.endsWith("-machine-2") && products.some((q) => q.slug === p.slug.replace(/-2$/, ""))) continue; // duplicate Kaleido
  let cs = p.categories.map((c) => c.slug);
  if (cs.includes("coffee-accessories-2")) cs = ["cafe-tools-accessories", "coffee-accessories"];
  if (cs.includes("syrups") && !cs.includes("davinci-gourmet")) cs.push("davinci-gourmet");
  if (cs.includes("malkonig")) cs = cs.filter((c) => c !== "ceado-coffee-grinders");
  cs = [...new Set(cs.filter((c) => catSlugs.has(c)))];
  // add ancestors
  const withAnc = new Set(cs);
  for (const c of cs) {
    let cur = categories.find((x) => x.slug === c);
    while (cur?.parent) {
      withAnc.add(cur.parent);
      cur = categories.find((x) => x.slug === cur.parent);
    }
  }
  const brandCat = ["malkonig", ...cs].find((c) => cs.includes(c) && brandByCat[c]);
  const brand = brandCat ? brandByCat[brandCat] : /JTC/i.test(p.name) ? "jtc" : null;
  const attrs = p.attributes.map((a) => ({ name: decode(a.name), values: a.terms.map((t) => decode(t.name)) }));
  const group = attrs.find((a) => a.name === "Group")?.values[0] ?? null;
  const flav = {};
  for (const a of attrs) if (STAR.includes(a.name) && /★/.test(a.values[0] ?? "")) flav[a.name.toLowerCase()] = (a.values[0].match(/★/g) || []).length;
  const specs = attrs
    .filter((a) => !["Size", "Brand", ...STAR, "Body(Grunge)", "Roast level"].includes(a.name) || (a.name === "Body" && !flav.body))
    .map((a) => ({ name: a.name.replace("Sizes: A, B, C, D", "Sizes"), value: a.values.join(", "), group: specGroup(a.name) }));
  const roast = attrs.find((a) => a.name === "Roast level")?.values[0] ?? null;
  const bodyNote = attrs.find((a) => a.name === "Body(Grunge)")?.values[0] ?? null;

  const shortText = text(p.short_description);
  const notes = [];
  if (withAnc.has("coffee-beans")) {
    for (const line of shortText.split("\n")) {
      const m = line.match(/^\s*(Flavou?r(?: Notes)?|Taste Notes|Taste profile|Origin|Region|Aroma|Acidity|Body|Process|Altitude)\s*:\s*(.+)$/i);
      if (m) notes.push({ label: m[1].replace(/^Flavor/i, "Flavour"), value: m[2].trim().replace(/\.$/, "") });
    }
  }
  const vlist = (variations[p.id] || []).map((v) => ({
    id: v.id,
    label: Object.values(v.attrs)[0],
    price: v.price || null,
    regularPrice: v.regular || null,
    inStock: !!v.inStock,
  }));
  const sizeOrder = (l) => (/1\s*kg/i.test(l) ? 1000 : parseInt(l, 10) || 0);
  vlist.sort((a, b) => sizeOrder(a.label) - sizeOrder(b.label));
  const pricedVariants = vlist.filter((v) => v.price);
  const simplePrice = p.type === "simple" && +p.prices.price ? +p.prices.price / 100 : null;
  const priced = simplePrice != null || pricedVariants.length > 0;
  if (seen.has(p.slug)) continue;
  seen.add(p.slug);
  out_products.push({
    id: p.id,
    slug: p.slug,
    name: decode(p.name).replace(/\s*\|\s*/g, " — "),
    type: priced && pricedVariants.length ? "variable" : "simple",
    pricingMode: priced ? "priced" : "quote",
    price: simplePrice ?? (pricedVariants.length ? Math.min(...pricedVariants.map((v) => v.price)) : null),
    regularPrice: p.type === "simple" && +p.prices.regular_price ? +p.prices.regular_price / 100 : null,
    variants: pricedVariants,
    inStock: p.is_in_stock && p.stock_availability?.text !== "Out of stock",
    categories: [...withAnc],
    primaryCategory: cs.find((c) => categories.find((x) => x.slug === c)?.parent) ?? cs[0] ?? null,
    brand,
    segments: brand && withAnc.has("coffee-machines") ? Object.entries(segmentBrands).filter(([, bs]) => bs.includes(brand)).map(([s]) => s) : [],
    badge: group,
    images: p.images.map((i) => ({ src: i.src, thumb: i.thumbnail, srcset: i.srcset, alt: decode(i.alt || p.name) })),
    short: clean(p.short_description),
    description: clean(p.description),
    specs,
    flavour: Object.keys(flav).length ? flav : null,
    roast,
    bodyNote,
    notes,
    featured: false,
    status: "publish",
    updatedAt: new Date().toISOString(),
  });
}
// categories without artwork borrow their first product image
for (const c of categories) if (!c.image) c.image = out_products.find((p) => p.categories.includes(c.slug) && p.images[0])?.images[0].src ?? null;
categories.find((c) => c.slug === "coffee-beans").image = U + "2026/01/Coffee-Beans.jpg";
categories.find((c) => c.slug === "sauces-syrups-powders").image = U + "2023/10/fragnant-lychee-1-1024x859.png";
// featured picks for the home page
for (const s of ["astoria-hollywood", "faema-e98up-a-2-espresso-machine", "victoria-arduino-e1-prima-espresso-machine", "gaggia-classic-evo-espresso-machine", "mazzer-super-jolly-v-pro", "malkonig-ek43-coffee-grinder", "barista-blend", "classic-mago"]) {
  const p = out_products.find((x) => x.slug === s);
  if (p) p.featured = true;
}

// local copies: the 8 the original site used, plus the rest taken from each maker's own site (Faema from Wikimedia Commons).
// Otto has no published logo, so it renders as its name.
const LOGOS = {
  "astoria": "/brands/astoria.png",
  "gaggia": "/brands/gaggia.png",
  "rok": "/brands/rok.svg",
  "catcher-gourmet": "/brands/catcher-gourmet.png",
  "victoria-arduino": "/brands/victoria-arduino.png",
  "cime": "/brands/cime.png",
  "jetinno": "/brands/jetinno.png",
  "davinci-gourmet": "/brands/davinci-gourmet.png",
  "faema": "/brands/faema.svg",
  "rocket": "/brands/rocket.svg",
  "mazzer": "/brands/mazzer.svg",
  "ceado": "/brands/ceado.svg",
  "dr-coffee": "/brands/dr-coffee.svg",
  "fiorenzato": "/brands/fiorenzato.png",
  "malkonig": "/brands/malkonig.png",
  "gemilai": "/brands/gemilai.png",
  "wpm": "/brands/wpm.png",
  "xlvi": "/brands/xlvi.png",
  "dg-lab": "/brands/dg-lab.png",
  "jtc": "/brands/jtc.png",
  "kaleido": "/brands/kaleido.png",
};
const brands = brandDefs.map(([slug, name, country, catSlugsB, banner]) => {
  const c = cats.find((x) => catSlugsB.includes(x.slug) && x.description);
  return {
    slug,
    name,
    country,
    // served locally: the 3D hero samples them as WebGL textures, which needs same-origin images
    banner: banner ? "/banners/" + slug + ".jpg" : null,
    logo: LOGOS[slug] ?? null,
    official: !!banner,
    story: c ? text(c.description) : "",
    order: brandDefs.findIndex((b) => b[0] === slug),
  };
});

// ---------- content ----------
const blog = posts.map((p) => ({
  slug: p.slug,
  title: decode(p.title.rendered),
  excerpt: text(p.excerpt.rendered).slice(0, 220),
  body: clean(p.content.rendered),
  cover: U + "2025/12/Coffee-Grinders-Smiths.jpg",
  publishedAt: p.date,
  author: "Smith's",
}));

const db = {
  version: 1,
  seededAt: new Date().toISOString(),
  settings: {
    companyName: "Smith's",
    tagline: "A HoReCa solutions provider to the F&B industry.",
    topBar: "Your HoReCa partner — just a call away",
    phone: "+880 1601-110853",
    phoneHref: "+8801601110853",
    eventsPhone: "01726-793362",
    email: "info@smithsbd.com",
    address: "HB Tower, Unit-401, House-1/A, Road 23, Gulshan-1, Dhaka-1212",
    mapUrl: "https://maps.app.goo.gl/2tNSaw1izyDsHZ948",
    mapEmbed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3651.0297428073095!2d90.41323591029578!3d23.78195517855982!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c74a172490d3%3A0x35475bef7bcbc327!2sSmith's!5e0!3m2!1sen!2sbd!4v1740547042655!5m2!1sen!2sbd",
    hours: "Saturday – Thursday, 10 am – 6 pm",
    facebook: "https://www.facebook.com/smithsdesigns",
    instagram: "https://www.instagram.com/smithstorebd/",
    whatsappNumber: "8801601110853",
    whatsappMessage: "I want to buy a coffee machine.",
    shippingFlatRate: 80,
    freeShippingOver: 0,
    codEnabled: true,
    ga4: "G-JNKCZ32PM1",
    metaPixel: "1402834978721367",
  },
  stats: [
    { value: 300, suffix: "+", label: "Machines sold and installed" },
    { value: 4200, suffix: "", label: "Hours of industry-grade training" },
    { value: 1100, suffix: "+", label: "Baristas trained and certified" },
    { value: 30, suffix: "", label: "World-class brands under one roof" },
  ],
  partners: ["grameenphone", "labaid", "unicef", "british-council", "ilo", "ict-division", "adb", "batb"].map((s) => ({
    name: { grameenphone: "Grameenphone", labaid: "LabAid", unicef: "UNICEF", "british-council": "British Council", ilo: "ILO", "ict-division": "ICT Division", adb: "ADB", batb: "BAT Bangladesh" }[s],
    logo: U + "2022/09/" + s + ".png",
  })),
  heroSlides: [...brandDefs.filter((b) => b[4]).map((b) => ({ brand: b[1], image: U + b[4], href: "/brand/" + b[0] })), ...extraBanners.map(([n, img]) => ({ brand: n, image: U + img, href: "/contact" }))],
  brands,
  categories,
  segments: [
    { slug: "commercial", name: "Commercial", blurb: "Multi-group machines built for café volume." },
    { slug: "office-coffee", name: "Office coffee", blurb: "Bean-to-cup machines for workplaces." },
    { slug: "home-prosumer", name: "Home & prosumer", blurb: "Café-grade espresso for the kitchen counter." },
    { slug: "manual", name: "Manual espresso", blurb: "Lever espresso with no power needed." },
  ],
  products: out_products,
  courses: [
    { slug: "barista-basic", title: "Barista Training — Basic", level: "Beginner", days: 1, sessionHours: 3, price: 4500, summary: "Grinding, dosing, tamping and your first properly textured milk.", active: true },
    { slug: "barista-intermediate", title: "Barista Training — Intermediate", level: "Intermediate", days: 2, sessionHours: 3, price: 7500, summary: "Dial-in, extraction diagnosis and consistent latte art.", active: true },
    { slug: "barista-professional", title: "Barista Training — Professional", level: "Professional", days: 3, sessionHours: 3, price: 10500, summary: "Bar workflow, calibration under pressure and advanced latte art.", active: true },
    { slug: "milk-science-latte-art", title: "Milk Science & Latte Art", level: "All levels", days: 2, sessionHours: 3, price: 5000, summary: "Proteins, temperature and the pours: heart, tulip, rosetta.", active: true },
    { slug: "customer-service-essentials", title: "Customer Service Essentials", level: "All levels", days: 2, sessionHours: 3, price: 8000, summary: "Front-of-house service, teamwork and handling a busy bar.", active: true },
    { slug: "home-bartending", title: "Home Bartending", level: "Beginner", days: 1, sessionHours: 5, price: 5000, summary: "Café-style drinks and mocktails at home with the tools you own.", active: true },
  ],
  timeSlots: ["11:00 AM", "05:00 PM"],
  cth: {
    title: "CTH Level 2 Award in Barista Skills",
    qualificationNumber: "610/0242/2",
    level: "Level 2",
    credits: 4,
    glh: 25,
    tqt: 40,
    image: U + "2026/08/Barista-CTH.jpg",
  },
  events: [
    {
      slug: "coffee-festival-dhaka-2026",
      title: "Coffee Festival Dhaka 2026 — Summer Edition",
      subtitle: "Brewing Bangladesh’s next coffee chapter",
      dates: "7–9 May 2026",
      venue: "International Convention City Bashundhara (ICCB), Dhaka",
      image: U + "2026/07/Coffee-Making.jpg",
      highlights: [
        ["The B2B floor", "Our commercial line-up — Astoria, Faema, Cime and Victoria Arduino — with setups sized for café owners ready to scale."],
        ["Live brewing", "Shots pulled all day, bean flavour profiles explored, and manual espresso on ROK."],
        ["Technical know-how", "Service packages and training shown beside the machines they support."],
      ],
    },
    {
      slug: "coffee-festival-dhaka-2025",
      title: "Coffee Festival Dhaka 2025",
      subtitle: "Innovation, craftsmanship and community",
      dates: "2025",
      venue: "ICCB, Dhaka",
      image: U + "2026/07/Coffee-Festival-1.png",
      highlights: [
        ["Hands-on exhibition", "Brewing tech, commercial grinders and high-performance espresso machines, up close."],
        ["Masterclasses", "Extraction mechanics to milk texturing for new café owners and baristas."],
        ["Partnerships", "Café owners, suppliers and industry leaders, connected on the floor."],
      ],
    },
    {
      slug: "coffee-festival-dhaka-2024",
      title: "Coffee Festival Dhaka 2024 — the first edition",
      subtitle: "The spark for Bangladesh’s specialty coffee scene",
      dates: "9–11 May 2024, 10:30 AM – 8:00 PM",
      venue: "International Convention City Bashundhara (ICCB), Dhaka",
      image: U + "2026/07/Hero-Image-1.png",
      highlights: [
        ["Machinery showcase", "Imported commercial espresso machines and precision grinders, setting the bar for Dhaka café setups."],
        ["Barista competitions", "Support for the local talent pushing espresso and latte art."],
        ["A launchpad", "The edition that made Smith’s the partner for complete coffee solutions."],
      ],
    },
  ],
  rentalFleet: [
    { name: "Astoria Tanya", kind: "machine" },
    { name: "CMA", kind: "machine" },
    { name: "VBM Lollo", kind: "machine" },
    { name: "Mazzer Mini", kind: "grinder" },
    { name: "Anfim", kind: "grinder" },
  ],
  posts: blog,
  leads: [],
  orders: [],
  customers: [],
  pagesNote: pages.length + " WordPress pages imported as routes",
};

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(db, null, 1));
fs.writeFileSync(out.replace("db.json", "db.seed.json"), JSON.stringify(db, null, 1));
console.log(`db.json: ${out_products.length} products (${out_products.filter((p) => p.pricingMode === "priced").length} priced), ${categories.length} categories, ${brands.length} brands`);
