# Smith's (smithsbd.com): Full Site Audit and Rebuild Specification

**Snapshot date:** 24 November 2026
**Source:** live crawl of https://smithsbd.com: rendered HTML of every page type, the public WordPress/WooCommerce REST APIs (`/wp-json/wp/v2/*`, `/wp-json/wc/store/v1/*`), the theme CSS, sitemaps, robots.txt, and a test cart session. No admin access was used.
**Raw data:** the JSON exports of products, categories, pages, posts and CMS blocks are in [`research/raw/`](research/raw/). Use them for content migration.

**Purpose:** this document records everything the current site does, says, and looks like, so a redesign and rewrite can improve it without losing the brand's identity. It covers the public site, the catalogue, the forms and lead flows, the design language, the current tech, the defects, and the requirements for the new site and its admin panel.

---

## Table of contents

1. [Company profile](#1-company-profile)
2. [Business model and how the site makes money](#2-business-model-and-how-the-site-makes-money)
3. [Information architecture](#3-information-architecture)
4. [Page-by-page specification](#4-page-by-page-specification)
5. [Forms and lead capture inventory](#5-forms-and-lead-capture-inventory)
6. [Catalogue structure](#6-catalogue-structure)
7. [Design language](#7-design-language)
8. [Brand voice and copy](#8-brand-voice-and-copy)
9. [Current technology and integrations](#9-current-technology-and-integrations)
10. [Defects, debt and clean-up list](#10-defects-debt-and-clean-up-list)
11. [Rebuild: functional requirements (public site)](#11-rebuild-functional-requirements-public-site)
12. [Rebuild: admin panel specification](#12-rebuild-admin-panel-specification)
13. [Rebuild: data model](#13-rebuild-data-model)
14. [Rebuild: recommended architecture](#14-rebuild-recommended-architecture)
15. [SEO, migration and redirect map](#15-seo-migration-and-redirect-map)
16. [Identity preservation checklist](#16-identity-preservation-checklist)
17. [Open questions for the business owner](#17-open-questions-for-the-business-owner)
18. [Appendix A: full product inventory](#appendix-a-full-product-inventory)

---

## 1. Company profile

| Item | Value |
|---|---|
| Trading name | **Smith's** (often styled **SMITH'S**; in the copy also "Smith's BD" and "SmithsBD") |
| Legal or group names seen | "Smith's (HORECA)", "Smith's Industries" (from the founder's signature on About Us) |
| Site tagline (WordPress) | "A HoReCa Solutions provider to the F&B Industry." |
| SEO title | "Smith's - Best Imported Coffee Machines Wholesaler & Distributor" |
| Top bar slogan | "Your HoReCa Partner—Just a Call Away!" |
| Positioning | A one-stop B2B (and some B2C) supplier of imported professional coffee equipment in Bangladesh: machines, grinders, roasters, beans, syrups, sauces and powders, café tools and furniture. Adds services on top: machine rental, servicing and maintenance contracts, barista hire, barista training (including an accredited UK CTH qualification), and café or HoReCa setup consulting. |
| Market | Bangladesh. Hotels, restaurants and cafés (HoReCa), offices (OCS, office coffee service), events, and home or prosumer buyers. |
| Founder / MD | **Samit Bin Salam**, MEng (Hons) UK, Founder / Managing Director |
| Address / showroom | HB Tower, Unit-401, House-1/A, Road 23, Gulshan-1, Dhaka-1212 ([map](https://maps.app.goo.gl/2tNSaw1izyDsHZ948)) |
| Showroom hours | 10 am to 6 pm, Saturday to Thursday (from the blog post; not shown elsewhere) |
| Main phone / WhatsApp | +880 1601-110853 |
| Secondary phone | 01726-793362 (the events hotline in the 2024 festival block) |
| Email | info@smithsbd.com |
| Facebook | https://www.facebook.com/smithsdesigns (note the "smithsdesigns" handle) |
| Instagram | https://www.instagram.com/smithstorebd/ |
| LinkedIn | None. The header only has a "share this page on LinkedIn" link. |
| Google Maps embed | Place "Smith's" at 23.7819, 90.4132 (used on the Contact page) |

### 1.1 Story (from the About Us page; keep the substance)

- Smith's began with one question: why shouldn't hotels, restaurants and cafés in Bangladesh get the same coffee and kitchen engineering as the best operations worldwide?
- The early years focused on coffee: importing espresso machines, grinders and brewing tools, and training baristas.
- The company grew from a coffee specialist into a **complete HoReCa solutions partner**: concept and workflow planning, equipment selection, installation and commissioning, preventive maintenance and engineering support. The scope now covers ovens, refrigeration, dishwashers, bar equipment and water systems as well as coffee. **The catalogue does not show this wider kitchen scope yet.**
- Core belief: "technology and hospitality should work seamlessly together". Smith's wants to be "the quiet partner in the background".
- Promise: "quality, consistency, and trust in every cup, every plate, and every service moment."
- About Us hero line: "Smith's - an unconventional take on re-engineering tackling the issues we face in this world we live in."
- "We Are: Partners in Every Coffee Journey."

### 1.2 Claims and proof points used on the site

Animated counters (Home and About):

| Value | Label |
|---|---|
| 300 | Machines sold |
| 4,200 | Hours of Industry-Grade Training Delivered |
| 1,100 | Baristas Trained & Certified |
| 30 | World-Class Coffee Brands Under One Roof |
| 1 | Trusted Partner for Complete Coffee Solutions |

Other claims:
- "As the original and largest coffee roaster in Bangladesh, we pioneered specialty coffee roasting in Dhaka". Beans are "100% premium Arabica beans, sourced from over 10 renowned origins around the world—including Bangladesh", with daily cuppings. Note that the catalogue also sells Robusta.
- "Barista training by award winning baristas."
- "Official Distributor" banners exist for Astoria, Victoria Arduino, Slayer, Faema, Conti, Gaggia, ROK, JTC, Mazzer, Mey Café, Fiorenzato and DaVinci Gourmet.

**Clients and partners logo strip:** Grameenphone, LabAid, UNICEF, British Council, ILO, ICT Division (Govt. of Bangladesh), ADB, BATB (British American Tobacco Bangladesh).

**Brands named in the blog post** (a wider portfolio than the catalogue shows): Victoria Arduino, Slayer, Faema, La Pavoni, Gaggia, Astoria, Wega, Cime, ECM, Profitec, Coffee Dazheng, T&Z. Grinders: Mazzer, Fiorenzato, Eureka, Macap, Victoria Arduino, Faema, Niche, Baratza. Manual espresso: Flair, ROK. Bean-to-cup: Necta, Dr. Coffee. Roasters: Kaleido, Sweet Coffee Italia, Coffee Crafters. Accessories: Yami/Lookyami. Blenders: Lehehe, JTC. Flavours: DaVinci Gourmet, Catcher Gourmet.

### 1.3 Related brands (verify with owner)

- **Kiva Han.** The site uses "Kiva Han Coffee Academy" imagery for training and "Kiva Han Coffee Beans" imagery for beans. A Dhaka café chain called Kiva Han, operating since 2013, lists its address as House-1/A, Road-23, Gulshan-1, which is the same building as Smith's ([Daily Star](https://www.thedailystar.net/business/news/inside-look-kiva-han-1992529)). Kiva Han is likely the sister café, roastery and academy brand. Confirm the relationship and whether it should appear on the new site.
- **Dr. Coffee BD.** The descriptions of 7 Dr. Coffee products hotlink images from `drcoffeebd.com`, which may be a related or partner site.

### 1.4 Events presence

Smith's exhibits at **Coffee Festival Dhaka** at ICCB (International Convention City Bashundhara) every year:

- **2024:** first edition, 9–11 May 2024, 10:30 AM to 8:00 PM. Machinery showcase and support for the barista competitions.
- **2025:** hands-on exhibition, masterclasses and B2B partnerships.
- **2026:** Summer Edition, 7–9 May 2026. Showcased Astoria, Faema, Cime and Victoria Arduino, with live brewing and ROK manual espresso.

---

## 2. Business model and how the site makes money

The site is **mainly a catalogue and lead generator, not a shop.**

| Revenue line | How the site supports it today |
|---|---|
| Equipment sales (machines, grinders, roasters, blenders, furniture, syrups) | **153 of 170 products have no price.** Cards show "Read more", and product pages show a **"Request A Quote"** popup form that sends the product name and URL as hidden fields. DaVinci products say "submit your Enquiry, and our DaVinci Gourmet representative will be in touch with you within two working days". The blog explains that prices are withheld because of forex fluctuation. |
| Coffee beans (retail) | 16 variable products are priced and purchasable, with sizes 250 g, 450 g and 1 kg. This is the only real e-commerce. |
| Misc retail | 1 priced simple product, a manual hand grinder at ৳5,000 (on sale from ৳5,500). |
| Machine rental and barista hire | Information page plus a quote form. |
| Service contracts (AMC, PMC, Technical Backup) | Information page plus a quote form. |
| Barista training | A booking form with 6 priced courses, plus a CTH Level 2 accredited course with a sign-up form. |
| Distribution / sub-dealership | A "Become a Distributor" lead form. |
| Café / HoReCa consulting | Mentioned in the About copy only. There is no page or form for it. |

**Checkout configuration (verified with a test cart, no order placed):**
- Currency: BDT, symbol `৳`, 2 decimals, prefix position, `,` thousands separator.
- Payment methods: **Cash on Delivery only.**
- Shipping: a single **Flat rate of ৳80.**
- Tax: none.
- Coupons: the endpoint exists; none tested.
- `/checkout/` redirects to `/cart/` when the cart is empty.
- WooCommerce order attribution (sourcebuster) is on.
- Product reviews: **0 reviews** on all products. Ratings are effectively unused.

---

## 3. Information architecture

### 3.1 Global header (desktop)

1. **Top bar** (42 px high, background `#0D54A1`):
   - Left: "Your HoReCa Partner—Just a Call Away!" followed by a `tel:` link to +880 1601-110853.
   - Right: Facebook share and LinkedIn share icons. These share the current page; they do not link to the company profiles.
2. **Main header** (120 px; 60 px when sticky; 1 px bottom border `rgba(129,129,129,.2)`):
   - Logo.
   - Mega-menu navigation.
   - Search: AJAX product search with a dropdown and a full-screen variant.
   - Wishlist icon.
   - Cart icon with "0 items / ৳ 0.00", which opens a slide-in side cart.
3. **Sticky header** after scroll.

**Primary navigation and mega menus.** Each mega menu is a Woodmart "HTML block" built with Elementor.

| Menu item | Mega menu contents |
|---|---|
| **Coffee Machines** → `/product-category/coffee-machines/` | Columns: **Coffee Machines Collection** (Astoria, Cime, DG Lab, Dr. Coffee, Faema, Gaggia, Gemilai, Jetinno, Rocket, Rok, Victoria Arduino, XLVI). **Commercial Coffee Machines** (Astoria, Cime, DG Lab, Faema, Victoria Arduino, XLVI) with a featured category card (Astoria, "7 products"). **OCS – Office Coffee Service** (Dr. Coffee, Jetinno) with a Dr. Coffee card. **Home + Prosumer Coffee Machines** (Gaggia, Gemilai, Jetinno, Rocket, Rok) with a Gaggia card. **Manual Espresso Maker** (Rok) with a Rok card. |
| **Coffee Grinders** → `/product-category/coffee-grinders/` | **Coffee Grinders** (Ceado, Faema, Fiorenzato, Gemilai, Mazzer, Victoria Arduino, Wpm). **Home Pro + Filter Coffee Grinders** (Gemilai, Wpm) with a WPM card. **Manual Espresso Coffee Grinders** with a featured product card for the Manual Grinder: price, sale badge, Add to cart, Wishlist. |
| **Coffee Beans** → `/product-category/coffee-beans/` | Single Origin and Coffee Blends links, plus 3 featured blend cards (Barista Blend, Cà Phê Blend, Classic Mago) showing the price range, flavour, taste notes, origin, and "Select options". |
| **Cafe Tools & Accessories** | Blenders, Cafe Furnitures, Coffee Accessories links, plus 3 category cards with product counts. |
| **Sauce, Syrup & Powder** | Tabbed: **DaVinci Gourmet** (sub-tabs Syrups, Sauces, Real Fruit Mixes) and **Catcher Gourmet** (sub-tabs Catcher Powder, Catcher Sauce). Each tab shows a product grid. |
| **Coffee Roasters** | 4 roaster product cards plus "View All ▶". |
| **Services** → `/services/` | 3 vertical tabs (Coffee Machine Rental, Service & Support, Barista Training). Each tab has an image, a paragraph, ✅ bullet points and "Learn More". |
| **Events** → `/events/` | Plain link. |

### 3.2 Mobile

- Header: hamburger ("Menu"), logo, cart.
- Off-canvas menu (300 px or 80 vw) that repeats the category tree, Services, Events, Wishlist, and "Login / Register".
- **Bottom toolbar** (below 1024 px): Shop, Wishlist, Cart (with count), My account.
- WhatsApp floating button appears on both desktop and mobile.
- Scroll-to-top button.

### 3.3 Footer

White background, built as a CMS block. It contains:

- Logo, Facebook, Instagram.
- **About Us:** Our Company, Contact Us.
- **Services:** Coffee Machine Rental, Service & Support, Barista Training.
- **Contact Information:** address (Google Maps link), email, phone.
- "© 2026 Smith's. All Rights Reserved."

There are **no** links to privacy, terms, refund, shipping, distributor, events, blog or training (CTH).

### 3.4 Floating and global elements

- **WhatsApp chat widget** (NinjaTeam WP WhatsApp):
  - Position: bottom right, 30 px offset.
  - Colour: green `#2db742`.
  - Button label: "Need Help? **Chat with us**".
  - Popup title: "Start a Conversation". Description: "Hi! Click one of our member below to chat on WhatsApp". Response text: "The team typically replies in a few minutes."
  - One account, "Smith's" (+8801601110853), always available. Prefilled message: "I want to buy a coffee machine."
- **Side cart** drawer.
- **Product quick actions:** wishlist and compare.
- **Cookie banner:** none.

### 3.5 Page inventory (all 70 published pages, plus key system URLs)

Status legend: **Core** = in navigation and maintained. **Orphan** = published but not linked in the nav (old landing pages). **Junk** = test, demo or empty.

| URL | Title | Status | Rebuild action |
|---|---|---|---|
| `/` | Home | Core | Rebuild |
| `/about-us/` | About Us | Core | Rebuild |
| `/contact/` | Contact | Core | Rebuild |
| `/services/` | Services | Core | Rebuild |
| `/coffee-machine-rental/` | Coffee Machine Rental | Core | Rebuild |
| `/coffee-machine-rental-quotation/` | Rental Quotation (form) | Core | Merge into the rental page form, then 301 |
| `/service-support/` | Service & Support | Core | Rebuild |
| `/service-and-support-quotation/` | Service Quotation (form) | Core | Merge into the service page form, then 301 |
| `/barista-training/` | **Broken.** Resolves to an image attachment page (`barista-training.png`) | Core link, broken | **Create a real training hub page** |
| `/book-your-course-for-barista-training/` | Barista training booking | Core | Merge into the training hub |
| `/cth/` | CTH Level 2 Award in Barista Skills (landing page) | Core | Rebuild as a course detail page |
| `/book-your-course-for-cth-accrediated-barista-training/` | Exact duplicate of `/cth/` | Duplicate | 301 to the CTH page |
| `/sign-up-for-cth-barista-skills-course/` | Short CTH sign-up | Duplicate | 301 to the CTH page `#sign-up` |
| `/events/` | Events (Coffee Festival 2024–2026) | Core | Rebuild (events module) |
| `/distributor/` | Become a Distributor | Orphan (not in nav) | Rebuild and link it in the footer |
| `/shop/` | Shop | Core | Rebuild |
| `/cart/`, `/checkout/`, `/my-account/` | WooCommerce system pages | Core | Rebuild |
| `/wishlist-2/` | Wishlist (active) | Core | Rebuild at `/wishlist/` |
| `/wishlist/` | Old empty wishlist | Junk | Delete (the new wishlist takes this path) |
| `/compare/` | Compare (rendered by JS) | Core | Rebuild or drop (see open questions) |
| `/blog/` + 1 post `/exploring-top-coffee-machine-suppliers-in-bangladesh/` | Blog | Thin | Rebuild with a blog module |
| `/privacy-policy/` | **Empty page** | Broken | Write the content |
| `/astoria-machines/`, `/hollywood/`, `/core600/`, `/tanya-r/`, `/greta/` | Old Astoria landing pages (2022–2023) | Orphan | 301 to the brand category or product (§15) |
| `/cime-coffee-machines/`, `/c0-00/`, `/c0-02/`, `/c0-03-neo/`, `/c0-05/` | Old Cime landing pages | Orphan | 301 |
| `/faema-coffee-machines/`, `/faema-machines-2/`, `/e98up-a-2/`, `/president-thermosifonic-a-2/`, `/prestige-a-1/`, `/prestige-a-2/`, `/prestige-a-2-compact/`, `/faema-grinders/`, `/touchmatch-black-eu/` | Old Faema landing pages | Orphan | 301 |
| `/gaggia-machines/`, `/gaggia-classic-evo/`, `/gaggia-codorna-prestige/`, `/gaggia-magneta-prestige/`, `/gaggia-naviglio-milk/` | Old Gaggia landing pages | Orphan | 301 |
| `/jetinno-machines/`, `/jetinno-jl30/` | Old Jetinno landing pages | Orphan | 301 |
| `/mazzer-grinders/`, `/major/`, `/mini/`, `/mini-a/`, `/mini-b/`, `/mini-filter/`, `/super-jolly/`, `/super-jolly-v-pro/` | Old Mazzer landing pages | Orphan | 301 |
| `/rok-machines/`, `/espressogc/` | Old ROK landing pages | Orphan | 301 |
| `/victoria-arduino-coffee-machines/`, `/e1-prima/`, `/white-eagle-leva/`, `/victoria-arduino-grinders/`, `/mdxs/`, `/e1-prima-atom/` | Old Victoria Arduino landing pages | Orphan | 301 |
| `/wpm-grinders/`, `/wpm-zd-15/` | Old WPM landing pages | Orphan | 301 |
| `/testing/`, `/listings/` (broken `[auto_listings_search]` shortcode), `/f1bd/` (empty) | Test pages | Junk | Delete, return 410 |
| `/portfolio/*` (9 lorem-ipsum items), `/project-cat/*` | Theme demo content, still in the sitemap | Junk | Delete, return 410 |

**Taxonomy and system URLs that exist:**
- `/product-category/{parent}/{child}/`
- `/product-tag/{slug}/`
- `?filter_brand={slug}`
- `/category/uncategorized/`
- `/author/admin/`
- `?s=…&post_type=product`
- `/feed/`
- Sitemaps under `/sitemap_index.xml` (Yoast): post, page, portfolio, product, category, cms_block_cat, woodmart_slider, project-cat, product_brand, product_cat, product_tag, author.

---

## 4. Page-by-page specification

### 4.1 Home (`/`)

The sections below are listed in render order. Each one must exist in the rebuild, in an improved form, and be editable from the admin panel.

1. **Brand hero carousels.** There are four Elementor image carousels of full-width **1920×500 "OFFICIAL DISTRIBUTOR {Brand}" banners**.
   - Settings: 2 slides per view on desktop, dots, autoplay every 5 s, pause on hover or interaction, infinite loop, 500 ms transition.
   - Banner style: dark, moody product photography (bar counters, warm wood, or black backgrounds). The brand logo sits top left in white. Below it, "OFFICIAL / DISTRIBUTOR" in thin uppercase sans, then the brand name in heavy bold sans.
   - Slides: Astoria, Victoria Arduino, Slayer, Faema, Conti, Gaggia, ROK, JTC, Mazzer, Mey Café, Fiorenzato, DaVinci Gourmet (2 variants).
   - Slide links are set by **inline JavaScript arrays** per carousel. Some open in a new tab and some do not. One link is broken: the Faema slide goes to `/product-category/coffee-machines/faema/`, which returns 404.
   - Rebuild: one managed **Hero Slides** collection, each slide with an image (desktop and mobile versions), alt text, a link and a brand reference.
2. **Category tiles (4):** Coffee Machines, Coffee Grinders, Sauces Syrups & Powders, Cafe Tools & Accessories. Each tile has a heading and a "Shop Now" link to its category.
3. **Service promos (3):** image, uppercase heading and "Read More".
   - "ANYTIME RENT A COFFEE MACHINE" (Astoria Hollywood front image) → rental.
   - "Get YOUR MACHINE SERVICED ANYTIME" → service & support.
   - "WE TEACH COFFEE TO PROFESSIONALS" (Kiva Han Coffee Academy image) → barista training. **This link is broken.**
4. **Featured product rows.** Woodmart product grids, 4 per row, each with a "Load more products" AJAX button:
   - Astoria Coffee Machines
   - Faema Coffee Machines
   - Cime Coffee Machines
   - Gaggia Coffee Machines
   - Grinders (Ceado, Victoria Arduino, Fiorenzato, Gemilai, Malkonig…)
   - Barista Tools & Accessories (several show "Sold out")
5. **Coffee Beans feature:** image plus "Coffee Beans" title, the roaster story paragraph (§1.2) and "Learn More" → beans category.
6. **Training CTA:** eyebrow "Master the Art of Coffee", heading "Become a Certified Barista", subtext "with Smith's Professional Training Program.", button "View Our Courses" → barista training (broken link).
7. **Stats counters (5)** that count up on scroll (§1.2).
8. **Partners** logo carousel (8 logos, fade-in).
9. **Contact CTA:** "Connect with us to learn more about the service" with a "Contact Us" button.

**Product card anatomy** (used across the site):
- Primary image; a second image appears on hover.
- Top-left badge: the group count from the "Group" attribute (e.g. `1GR`, `2GR`, `3GR`), or `Sold out`, or `Sale`.
- Wishlist heart.
- Title.
- Category links (e.g. "Coffee Machines, Astoria").
- Then either the price with "Add to cart" or "Select options" (variable products), or **"Read more"** when there is no price.
- Bean cards also show the short description: flavour, taste notes and origin.

### 4.2 Shop and category archive (`/shop/`, `/product-category/...`)

- **Category hero.** This is a custom shortcode (`smiths-category-hero`) used on top-level categories such as Coffee Machines and Coffee Beans.
  - Full-bleed, min-height 360 px (280 px on mobile), dark `#202020` background image with a black overlay at 0.52.
  - Centred white H1 at `clamp(34px, 5vw, 64px)`.
  - Below the title, a centred row of **subcategory links with product counts** (e.g. "Astoria · 7 products"), underline style. On mobile this collapses to a "Categories" accordion.
- Breadcrumb: Home › Category.
- Category description paragraph. These are SEO-oriented, e.g. "Looking for the best coffee machines in Bangladesh? … fast nationwide delivery."
- Toolbar:
  - "Show 9 / 12 / 18 / 24" per page.
  - Sort: Default, Popularity, Latest, Price low to high, Price high to low.
  - Grid view with 4 columns.
- **Filter by brand** widget with brand logos and counts (`?filter_brand=`).
- Pagination with numbered pages.
- Side mini-cart widget.

### 4.3 Product detail: quote-only product (e.g. `/product/astoria-hollywood/`)

- **Gallery:** main image, thumbnails, "Click to enlarge" lightbox. The group badge appears on the image.
- **Breadcrumb:** Home › Coffee Machines › Astoria. Previous/next product arrows show hover previews, plus a "Back to products" link.
- **Title** (H1).
- **"At a glance" highlights:** Machine Type, Group, Boiler Size, Power.
- **Short description:** the marketing line.
- **"Request A Quote" button.** It opens a modal (800 px) with **Fluent Form #3, "Product Enquiry Form"** (§5). Hidden fields carry the product URL and product name.
- Compare button.
- Meta: Categories, Tag, Share (Facebook, LinkedIn).
- **Tabs:**
  - **Description:** the long marketing copy plus an SEO line.
  - **Additional information:** the attribute table.
  - **Standard Features** (custom tab): a feature list.
  - **Technical Features** (custom tab): specs in metric and imperial, e.g. "540 mm / 21,25 in".
- **Custom specs component (`sap-specs`).** Under "PRODUCT DETAILS", it shows the heading "Technical Specifications" with the intro "Key machine details and complete specifications". Highlight chips (Group, Boiler Size, Power) sit above collapsible groups:
  - "Performance & Capacity" (n details)
  - "Dimensions & Weight"
  - "Electrical & Power"

  Each group has a count badge and a chevron. **This is a good pattern; keep it and make it data-driven.**
- **Related products** carousel.

### 4.4 Product detail: purchasable variable product (coffee beans, e.g. `/product/barista-blend/`)

- Price range (e.g. ৳850 – ৳1,450).
- Short description in a structured format:
  - "Flavor: …"
  - "Taste Notes: …"
  - "Origin: …"
  - Single origins add "Region / Aroma / Acidity / Body / Taste profile".
- **Size selector** (250 gm / 450 gm / 1 Kg) with a "Clear" link, a quantity stepper (− / +) and "Add to cart".
- SKU: N/A. **No product has a SKU.**
- Description: a tagline ("Dhaka's Premiere Espresso") plus cupping notes.
- **Additional information: a flavour profile shown as star ratings** (Aroma ★★★★★, Balance ★★★★★, Sweetness ★★★★☆, Acidity ★★★☆☆, Body ★★★★☆), plus Roast level ("Combination of Medium light and Medium dark") and Body ("Rich Body"). **This flavour profile is a signature element; make it a proper visual component.**

### 4.5 Services hub (`/services/`)

Three alternating image and text blocks, each with a "Learn More" link: Coffee Machine Rental, Service & Support, Barista Training. Each block uses ✅ checklists:
- Service & Support: "On-site diagnostics and repair; Genuine spare parts and accessories; Maintenance packages tailored to your needs; Professional guidance and training for your team".
- Barista Training: "Beginner to professional levels; Hands-on training with real equipment; Expert instructors & small class sizes".

### 4.6 Coffee Machine Rental (`/coffee-machine-rental/`, `/coffee-machine-rental-quotation/`)

- **What's included:** a professional espresso machine with grinder, filter carriers, tamper, milk jugs, fresh water tank, drain tank, water pump, knock box and cleaning materials. The Italian machine has a steam pipe for latte art.
- **Suitable for:** office, café, restaurant, hotel, resort, public facility, conference, trade show.
- **Optional packages:** cups, roasted beans, sugar, milk, syrups, sauces, chocolates, tea.
- **Hire a Professional Barista** (anchor `#barista-hire`): "young and driven baristas".
- **Requirements per capacity:**
  - Capacity: about **150 drinks per hour per machine** (with an experienced barista).
  - Space: a desk at least **150 cm W × 60 cm D**.
  - Power: **1 separate supply, 16 A / 230 V**. Water and drain tanks are included.
- **Rental machines listed:** Astoria Tanya, CMA, VBM Lollo. **Rental grinders:** Mazzer Mini, Anfim. None of these are catalogue products.
- "Request A Quote" goes to the quotation page. That page repeats its whole intro and form **twice** (a bug) and has the rental form (§5).

### 4.7 Service & Support (`/service-support/`, `/service-and-support-quotation/`)

- Intro: "Marching towards greatness through professional service".
- Three service plans, each with "Request A Quote":
  1. **Annual Maintenance Contract (AMC):** nominal charges, 365 days of service backup, analytics-based inspections.
  2. **Preventive Maintenance Contract (PMC):** runs alongside the warranty, with periodic visits and training. Repairs during the warranty period are free.
  3. **Technical Backup:** nationwide coverage "at the lowest cost".
- The quotation page adds: installation, troubleshooting, repairs, **extended warranties**, and "free, no-obligation quote".

### 4.8 Barista Training

There is **no overview page**: `/barista-training/` is broken. Training content is spread across:

**a) `/book-your-course-for-barista-training/`.** Intro: Basic, Intermediate and Professional Latte Art courses. The booking form lists the **course catalogue with prices**:

| Course | Duration | Price (BDT) |
|---|---|---|
| Barista Training – Basic | 1 day (one 3-hour session) | 4,500 |
| Barista Training – Intermediate | 2 days (3-hour sessions) | 7,500 |
| Barista Training – Professional | 3 days (3-hour sessions) | 10,500 |
| Customer Service Essentials | 2 days (3-hour sessions) | 8,000 |
| Home Bartending | 1 day (one 5-hour session) | 5,000 |
| Milk Science & Latte Art | 2 days (3-hour sessions) | 5,000 |

Time slots offered: "11:00 PM" (almost certainly a typo for 11:00 AM) and "05:00 PM". Group size options: 01, 02, 03, 04 or more.

**b) `/cth/`: CTH Level 2 Award in Barista Skills.** This is the best-designed page on the site. Its structure is the template for the rebuild:
- **Hero:** "Official CTH Qualification". Title "CTH Level 2 Award in Barista Skills". Subtitle "Build Professional Barista Skills for the Coffee & Hospitality Industry". Two buttons: "Sign Up for the Course" (`#sign-up`) and "View Course Details" (`#details`). Ticks: CTH Qualification, Professional Training, Practical Assessment, Career-Focused Skills.
- **Fact tiles:** Level 2 (UK Qualification), 4 Credits, 25 Hours Guided Learning, 40 Hours Total Qualification Time, Qualification Number **610/0242/2**.
- **Outcomes list** with an image.
- **"Is this course right for you?"** (4 personas): Aspiring Baristas, Hospitality Professionals, Students & Career Starters, Coffee Enthusiasts.
- **Why choose** (6 cards): Practical Barista Skills, Coffee & Beverage Knowledge, Professional Equipment, Milk Texturing & Presentation, Hospitality Service, Career Foundation.
- **What you will learn:** 6 numbered modules (01–06): Coffee Knowledge; Espresso & Grinder Skills; Beverage Preparation; Milk Skills & Presentation; Equipment Care & Hygiene; Customer Service & Teamwork.
- **FAQ accordion:**
  - Minimum age 16.
  - IELTS 4.5 or equivalent if English is not the learner's first language.
  - Assessment: 1 practical assessment plus 1 online MCQ, with 75% to pass.
  - Grades: Pass, Merit, Distinction.
  - Career roles.
- **Sign-up form** (§5).

### 4.9 Events (`/events/`)

- Title: "Coffee Festival Dhaka – Bangladesh's Biggest Coffee Experience".
- Anchor tabs: Coffee Festival 2026, 2025, 2024.
- Each edition has a title, subtitle, a narrative in bold-lead bullet style ("The Ultimate B2B Experience: …"), and a hero image.
- The 2024 block also has exhibition details: date, time, venue with a map link, and the hotline.

### 4.10 About Us (`/about-us/`)

1. Hero.
2. "We Are – Partners in Every Coffee Journey" with an image.
3. **Founder's Story:** founder photo and a 5-paragraph story with a signature.
4. "Why We Are The Best in the Business!": "From roasting to pouring with love. Under one-roof we provide all solutions from micro to commercial roasting, grinding, brewing, and training." Image collage of 7 images.
5. "What Solution will you find from us?": 4 cards (Coffee Machine Rental, Service & Support, Barista for Hire, Barista Training).
6. "Why Choose Us?": 4 bullets (fast technical support, flexible rental plans, customizable solutions, commitment to satisfaction).
7. Stats counters.

### 4.11 Contact (`/contact/`)

- Intro: "Have questions? Contact Smith's BD, the leading coffee machine supplier in Bangladesh…"
- "Have a question? Get in touch with us" with the CF7 contact form (§5).
- Google Map embed.

### 4.12 Become a Distributor (`/distributor/`)

- Pitch: "Looking to expand your business?" Smith's offers comprehensive coffee-industry solutions and supports sub-dealers.
- Fluent Form #6, "Sub-Dealership" (§5).

### 4.13 Blog

- `/blog/` lists posts with category, author, date, comment count, excerpt and "Continue reading".
- There is **one post:** "Exploring Top Coffee Machine Suppliers in Bangladesh". Its byline shows two dates (Oct 5, 2025 and Sep 30, 2024).
- Comments are open with the WordPress comment form.

### 4.14 Account, cart, wishlist, compare, search, 404

- **My account:** side-by-side Login (username or email, password, remember me) and Register (email only, password emailed, honeypot "Anti-spam" field).
- **Cart (empty state):** "Your cart is currently empty. Before proceed to checkout you must add some products to your shopping cart. You will find a lot of interesting products on our 'Shop' page." with "Return to shop".
- **Wishlist (empty state):** "This wishlist is empty…" Works for guests.
- **Compare:** a Woodmart compare table (JS).
- **Search:** live AJAX product suggestions; the results page uses the shop grid.
- **404:** "Not Found / This is somewhat embarrassing, isn't it? … Maybe try a search?" with a post search box.

---

## 5. Forms and lead capture inventory

Three form systems are in use: Contact Form 7, Fluent Forms and WooCommerce. All of them must move to **one form and leads engine** in the rebuild (§12.4).

| # | Form | Location | Fields (exact) | Notes and defects |
|---|---|---|---|---|
| F1 | General contact | `/contact/` (CF7) | Name, Email, Contact Number (tel), Subject, Your message | |
| F2 | Product enquiry ("Request A Quote") | Modal on every quote-only product (Fluent #3) | First Name, Last Name, Company Name (optional), Street Address, Town / City, Contact Number (`type=number`), Email, Order Quantity (number), Your Message. **Hidden:** product URL, product name. | `type=number` drops leading zeros from BD phone numbers. |
| F3 | Rental quotation | `/coffee-machine-rental-quotation/` (CF7) | First Name\*, Last Name\* (**placeholder wrongly says "First Name\*"**), Contact Number\*, Email Address\*, Company Name, Address\*, Espresso Machine select (Astoria Tanya / CMA / VBM Lollo), Grinder select (Mazzer Mini / Anfim), Rental period checkboxes (Daily / Weekly / Monthly), Your message | Rendered twice on the page. No date or duration fields. No barista-hire option. |
| F4 | Service quotation | `/service-and-support-quotation/` (CF7) | First Name\*, Last Name\* (same placeholder bug), Contact Number\*, Email\*, Company Name, Address\*, Service Type (AMC / PMC / Technical Backup / Other), "Describe the service you require\*" | No machine brand, model or serial fields. |
| F5 | Barista course booking | `/book-your-course-for-barista-training/` (CF7) | First Name, Last Name, Contact Number, Email, Address (textarea), Date (date picker), Time (11:00 PM / 05:00 PM), Number of People (01–04+), Course checkboxes (6 courses with prices, §4.8) | No payment and no seat availability. |
| F6 | CTH sign-up | `/cth/` and its duplicates (CF7) | First Name, Last Name, Contact Number, Email | |
| F7 | Distributor / sub-dealer | `/distributor/` (Fluent #6) | Business Owner Name, Business Name, Contact Number (number), E-mail Address, Address, Business Details | |
| F8 | Login / Register | `/my-account/` (WooCommerce) | Login: username or email, password, remember me. Register: email. | |
| F9 | Blog comment | Posts (WordPress) | Comment, Name, Email, Website, cookie consent | No moderation queue in the rebuild unless comments are kept. |
| F10 | WhatsApp | Floating widget | Opens wa.me with the prefilled text | Analytics off. |

Email delivery uses FluentSMTP (Outlook OAuth is configured, so mail probably goes through Microsoft 365).

---

## 6. Catalogue structure

### 6.1 Counts

- **170 products:** 152 simple, 18 variable.
- **17 priced** (16 bean products plus 1 hand grinder). **153 quote-only.**
- **50 out of stock**, mostly accessories and syrups.
- Images per product: 84 products have 1 image; the maximum is 8.
- 0 SKUs, 0 reviews.
- **1,399 media files** in the library.

### 6.2 Category tree (current, with live product counts)

```
Cafe Tools & Accessories (30)
  ├ Blenders (1)
  ├ Cafe Furniture (3)
  └ Coffee Accessories (26)
Coffee Accessories [coffee-accessories-2] (1)        ← duplicate top-level
  └ Coffee Brewing Equipment (1)
Coffee Beans (16)
  ├ Coffee Blends (3)
  └ Single Origin (12)
Coffee Brewers (1)
Coffee Grinders (18)
  ├ Ceado (5)  ├ Faema (1)  ├ Fiorenzato (1)  ├ Gemilai (1)  ├ Malkonig (2)
  ├ Mazzer (6) ├ Otto (1)   ├ Victoria Arduino (2)          └ Wpm (1)
Coffee Machines (44)
  ├ Astoria (9) ├ Cime (7) ├ DG Lab (2) ├ Dr. Coffee (7) ├ Faema (5) ├ Gaggia (4)
  ├ Gemilai (3) ├ Jetinno (1) ├ Rocket (2) ├ Rok (1) ├ Victoria Arduino (2) └ XLVI (1)
Coffee Roasters (16)
  ├ Kaleido Sniper M1 Series (1) ├ M2 Series (4) ├ M6 Series (2) └ M10 Series (3)
On Sale (0)
Printing & Packaging (1)
Sauces, Syrups & Powders (0 direct)
  ├ Catcher Gourmet (16): Powder (6), Sauce (10)
  └ DaVinci Gourmet (27): Syrups (16), Sauces (5), Real Fruit Mixes (6), New Products (2),
                          Beverage Blends (0), Essential & Intense Series (0)
Uncategorized (0)
```

**Brand is modelled three different ways today:** as subcategories, as the `product_brand` taxonomy (14 brands, mostly 0 counts), and as a "Brand" attribute. The rebuild must use **one Brand entity** with a logo, banner, story and an "official distributor" flag.

**Merchandising groups used in the mega menu** but not stored as data: Commercial, OCS (Office Coffee Service), Home + Prosumer, Manual Espresso, Home Pro + Filter Grinders, Manual Espresso Grinders. Model these as **Segments / Use-cases**, a many-to-many tag on products.

### 6.3 Attributes and specs

Specs are stored in four different places: WooCommerce attributes (only about 15 products), HTML tables in the description, custom "Standard Features" and "Technical Features" tabs, and short-description text. The attributes seen are:

- **Machines:** Machine Type, Group (1GR/2GR/3GR), Boiler Size, Power, Voltage, Height, Width, Depth, Net Weight, Gross Weight, Water Steam Wands, Display
- **Grinders:** Burrs, Hopper, Grinding Capacity, Grinding Adjustment Type
- **Beans:** Size (variation), Roast level, Body, Aroma / Balance / Sweetness / Acidity / Body (1–5 stars), Origin, Region, Flavour, Taste notes
- **Other:** Capacity, Heat Capacity, Weight, Materials, Sizes
- **Roasters** (free text): Brand, Type, Controller, Operation System (Artisan), Connection (USB/Bluetooth), batch range (e.g. 50–400 g)
- **Dr. Coffee** (free text): Water Tank Capacity, Bean Hopper Capacity, Water supply, Display size, Advised daily output (cups), Rated voltage
- **Syrups and sauces:** Product information and Ingredient declaration

The rebuild needs **typed spec templates per product family** (§13), migrated from the free text.

### 6.4 Tags

There are 64 tags, almost all equal to the product name, so they add no value. Drop them, or replace them with useful facets.

### 6.5 Catalogue data defects

- Two DaVinci syrup groups: 5 syrups (Blue Ocean, French Vanilla, Vanilla, Hazelnut, Caramel) sit only in "SYRUPS" without the DaVinci parent.
- Malkonig products are also assigned to Ceado.
- "Paper Cups" has Brand = Rok.
- The Kaleido M2 PRO exists twice (`…-machine` and `…-machine-2`). The DaVinci "Caramel" sauce and syrup use the slugs `caramel` and `caramel-2`.
- Header mega-menu counts are stale (e.g. "Astoria 7 products" while the category has 9).
- Rental machines (Astoria Tanya, CMA, VBM Lollo) and grinders (Mazzer Mini, Anfim) are not catalogue products.

---

## 7. Design language

### 7.1 Logo and favicon

- **Wordmark:** "Smith's" in a dark navy, bold display serif or slab face. The **"i" is replaced by a blue "info-style" glyph**: a royal-blue stem with a dot made of concentric circles (dark blue ring, light blue fill). A small star or sparkle replaces the apostrophe above the final "s".
  - Current file: `2022/09/ddd@300x…png`, only **110×50 px**.
  - **Get a vector master (SVG) from the owner.**
- **Favicon:** the blue "i" glyph alone. Concentric light-blue/cyan circles over a royal-blue stem.
- The "i" mark is the core identity asset. Keep it in the rebuild and use it as an icon, loader and pattern motif.

### 7.2 Colour palette (from the theme settings and Elementor kit)

| Token | Hex | Use today |
|---|---|---|
| `brand-primary` | **#0D54A1** (rgb 13,84,161) | Top bar, accent buttons, links, primary colour |
| `brand-primary-hover` | #4B74A0 | Button hover |
| `brand-blue-600` | #1358A3 | Home accents |
| `brand-blue-800` | #084275 | Home section backgrounds and headings |
| `brand-navy` | **#091D35** | Dark sections; close to the logo navy |
| `slate-800` | #273748 | Dark text blocks |
| `surface-tint` | #F2F5F8 | Light section backgrounds |
| `ink-900` | #242424 | Headings |
| `ink-700` | #333333 | Titles and links |
| `ink-500` | #777777 | Body text |
| `black` | #000 / #0A0A0A | Page-title bars, dark hero backgrounds (#202020 with overlay 0.52) |
| `white` | #FFFFFF | Footer background, cards |
| `success` | #459647 | Notices |
| `warning` | #E0B252 | Notices |
| `whatsapp` | #2DB742 | Chat button |
| (unused theme default) | #FBBC34 | Woodmart "alternative" yellow. **Not part of the brand; drop it.** |

**Character:** corporate royal blue and navy, contrasted with dark, warm, moody coffee photography (browns, wood, black) and Italian-machine chrome. Blue carries the UI; the photography supplies the warmth.

### 7.3 Typography

| Role | Current | Notes |
|---|---|---|
| Body and UI | **Poppins** 400, 14 px, #777 | Woodmart global |
| Headings | **Poppins** 600, #242424 | Product titles use 500 |
| Header nav | Poppins 600, 13 px, no transform | Mega-menu links 600, black |
| Widget titles | Poppins 600, 16 px, UPPERCASE | |
| Home section accents | Montserrat, **Fjalla One** (condensed display), Roboto, Roboto Slab | Loaded by Elementor |
| Bangla | Hind Siliguri (loaded but no Bangla content) | Keep for future bilingual support |

**Rebuild recommendation:** cut to **2 families**. Use Poppins (or a close geometric sans) for UI and body. Optionally use one condensed display face such as Fjalla One for big uppercase promos ("ANYTIME RENT A COFFEE MACHINE"). Keep Hind Siliguri only if Bangla is added.

### 7.4 Shape, layout and components

- **Corners: square.** Border radius is 0 on buttons, inputs and cards. Keep this crisp, engineered look.
- **Buttons:**
  - Accent: blue fill, white text, `inset 0 -2px 0 rgba(0,0,0,.15)` bottom "lip", moves 1 px down on press.
  - Default: `#f7f7f7`.
- **Inputs:** 2 px borders, 42–46 px tall.
- **Container:** 1222 px for Woodmart and 1120 px for Elementor sections. Gaps of 20/30 px.
- **Product grid:** 4 columns on desktop, 2 on tablet, 2 (or 1) on mobile. Hover swaps to the second image.
- **Badges:** small uppercase labels on images ("2GR", "Sold out", "Sale").
- **Dark full-bleed heroes** with centred white titles (category heroes, page-title bars `#0a0a0a`).
- **Iconography:** Woodmart line icon font. ✅ emoji for checklists. ★ characters for bean ratings.
- **Spec presentation:** highlight chips plus collapsible spec groups with counts (`sap-specs`).
- **Mega menus:** wide panels with link columns plus featured category or product cards.
- **Motion:**
  - Swiper carousels (autoplay 5 s, slide 500 ms).
  - Count-up counters on scroll.
  - Elementor fade-in on the partner logos.
  - Image hover swap.
  - Sticky header shrinking from 120 to 60 px.
  - Modal popups for quotes.

### 7.5 Imagery style

- **Brand banners:** cinematic, low-key interiors (warm bar counters, wood, bottles) or pure black product line-ups. The logo is white top left, with a left-aligned "OFFICIAL DISTRIBUTOR / Brand" type lock-up.
- **Product shots:** mostly manufacturer packshots on white, some at 800×800. The aspect ratio is inconsistent: some are PNG cut-outs, some are lifestyle shots.
- **Real photos:** Facebook-sourced event and training photos (Coffee Festival, the barista classroom, the founder portrait).
- **Rebuild:** enforce square 1:1 product images on a neutral background, a 2nd lifestyle image, and AVIF/WebP output.

---

## 8. Brand voice and copy

- **Tone:** confident, professional B2B, warm about coffee culture. Key phrases to keep:
  - "one-stop solution"
  - "HoReCa partner"
  - "under one roof"
  - "from roasting to pouring with love"
  - "360° coffee experience"
  - "world-class imported"
  - "Italian craftsmanship"
  - "growing Bangladesh's coffee culture—one great cup at a time"
- **Patterns:** ✅ checklists; bold-lead bullet points ("The Machinery Showcase: …"); uppercase CTAs ("Request A Quote", "Learn More", "Shop Now", "Read More", "View Our Courses").
- **Language:** English only. Bangla is not offered, though a Bangla font is loaded.
- **Copy quality issues to fix while keeping the meaning:**
  - "alone installing innumerable number of machines"
  - "Great is the small versatile machine" (should be "Greta…")
  - "Accrediated"
  - "Codorna" / "Magneta" (should be Cadorna / Magenta)
  - "Click one of our member below"
  - The meta description ends with a stray `"` and runs on.
  - Some ALL-CAPS category names ("SYRUPS", "SAUCES", "REAL FRUIT MIXES", "NEW PRODUCTS").

---

## 9. Current technology and integrations

| Layer | Current |
|---|---|
| CMS | WordPress 7.1.4 |
| Commerce | WooCommerce 11.3.0 (Store API, COD, flat rate) |
| Theme | **Woodmart 8.4.1** (header builder, mega menus via `cms_block`, wishlist, compare, AJAX search, product tabs, counters, popups, size guide) |
| Page builder | Elementor 4.4.0 (plus Elementor AI and an Elementor MCP composer) |
| Forms | Contact Form 7, Fluent Forms, FluentSMTP |
| SEO | Yoast SEO (sitemaps, OG tags, schema) |
| Chat | NinjaTeam WP WhatsApp |
| Tracking | **GA4 `G-JNKCZ32PM1`** and **Meta Pixel `1402834978721367`**, both through PixelYourSite. WooCommerce order attribution (sourcebuster). |
| Performance | Jetpack Boost, Smush (lazy load), Cloudflare CDN (`s-maxage=2592000`) |
| Security | Wordfence plus Wordfence Login Security, HSTS, `X-Frame-Options: SAMEORIGIN`, `nosniff`, `Permissions-Policy` |
| Other plugins | Jetpack, Code Snippets (custom category hero and spec component), Duplicate Post, All-in-One WP Migration, WooCommerce POS catalog API |
| robots.txt | `Crawl-delay: 10`; disallows `/wp-admin/`, `/wp-includes/` and a few generic paths |
| Page weight | Home HTML is about **633 KB**. About 200 KB of that is the header, because mega menus render full product cards on every page. Around 60 separate JS files and 5+ font families. |

---

## 10. Defects, debt and clean-up list

Fix all of these in the rebuild. None of them should be carried forward.

**Broken links and pages**
1. `/barista-training/` is linked from the home page, footer, Services, About and the hero CTA. It resolves to an **image attachment page**, so there is no training overview.
2. `/?page_id=482` (mobile menu "Barista Training") returns **404**.
3. The hero Faema slide links to `/product-category/coffee-machines/faema/` (**404**).
4. Mega-menu and footer links that return **404**: `/product-category/coffee-grinders/faema-grinders/`, `/gemilai-grinders/`, `/wpm-grinders/`.
5. Several mega-menu column headings and Services tabs link to `#`.
6. The privacy policy page is **empty**. There are no Terms, Refund/Return, Shipping/Delivery or Warranty pages, even though the site takes COD orders.

**Duplicate, demo and junk content**
7. The CTH page exists 3 times. The rental and service quote pages repeat their content. The Cime landing page repeats its 4 models three times.
8. The Woodmart demo content is still published and indexed: 9 lorem-ipsum portfolio items, project categories, blog categories and tags (decoration, furniture, sofa…), 2021 demo CMS blocks, a promo popup, and the "woodmart_slider" sitemap.
9. Test pages are live: `/testing/`, `/listings/` (broken shortcode), `/f1bd/`, and two wishlist pages.
10. About 40 orphaned old brand and model landing pages duplicate the product pages, which splits SEO.

**UX and data**
11. 153 products show no price and only "Read more". There is no clear "Price on request" label on cards.
12. Phone fields use `type=number`, which strips leading zeros.
13. The rental form "Last Name" placeholder says "First Name\*". The training time slot reads "11:00 PM".
14. Brand is modelled three ways. Specs are stored in four places. There are no SKUs and stale menu counts.
15. Dr. Coffee product images are hotlinked from a third-party domain.
16. The top-bar social icons are share links, not profile links. The footer has no LinkedIn or YouTube.
17. `user-scalable=no, maximum-scale=1.0` blocks pinch-zoom, which is an accessibility failure.
18. The blog post shows two conflicting dates.
19. Homepage carousel links are hard-coded in inline `<script>` arrays and are not editable as data.
20. The heavy page payload: mega menus are server-rendered with product cards on every page, and too many fonts and scripts load.
21. There is no cookie or consent notice even though the Meta Pixel and GA4 fire on load.
22. The REST API exposes the full plugin route list. The new stack should expose only what it needs.

---

## 11. Rebuild: functional requirements (public site)

**P0 = launch-blocking, P1 = launch target, P2 = later.**

### 11.1 Global
- **P0** Responsive header with announcement/top bar (editable text and phone), logo, mega menu (data-driven from categories, segments and featured items, rendered lazily or client-side), search, wishlist, cart, account.
- **P0** Mobile off-canvas nav and **bottom toolbar** (Shop, Wishlist, Cart, Account).
- **P0** Footer with editable columns, including legal pages, Distributor, Events, Blog, Training and social profiles (FB, IG, plus LinkedIn and YouTube if they exist).
- **P0** WhatsApp floating button with an editable number, label and prefilled message. The message is **context-aware**: on a product page it names the product.
- **P0** Click-to-call everywhere on mobile.
- **P1** Cookie consent that gates GA4 and the Meta Pixel.
- **P1** Bilingual-ready (EN now, BN later) through i18n keys. Keep Hind Siliguri or Noto Sans Bengali available.

### 11.2 Catalogue
- **P0** Category pages with a hero (image, title, subcategory chips with counts), breadcrumb, description, sort (latest, popularity, price, name), page size, pagination or infinite load.
- **P0** **Faceted filters:** brand (with logos), segment/use-case (Commercial, OCS, Home/Prosumer, Manual), group count, availability, price (only where priced), and family-specific specs (boiler size, burr size, roast level, origin…).
- **P0** Brand pages: logo, "Official Distributor" badge, banner, story, product grid. They replace the old brand landing pages.
- **P0** Product page:
  - Gallery with zoom and lightbox.
  - Badges.
  - At-a-glance chips.
  - Short description.
  - **Pricing mode per product:** `priced` (Add to cart), `quote` ("Request a quote" modal and WhatsApp CTA), or `priced_and_quote` (B2B bulk quotes alongside retail).
  - Data-driven spec component (groups, counts, collapsible, metric and imperial).
  - Features list.
  - Downloads (brochures and manuals, PDF).
  - Related products and "Frequently paired" items (machine + grinder + accessories).
  - Share.
  - Previous/next navigation.
- **P0** Coffee bean product: variant selector (size, and optionally grind type), **flavour profile visual** (5 axes rated 1–5, shown as bars, radar or stars), roast level, origin or region, taste notes, brew suggestions.
- **P1** Compare up to 4 machines or grinders side by side, using the spec templates.
- **P1** Wishlist for guests (local) and users (synced).
- **P1** Live search with product, category and brand suggestions and typo tolerance.
- **P2** Machine configurator or "café setup builder" (machine + grinder + tools, which produces a quote request).

### 11.3 Commerce
- **P0** Cart, side cart, checkout with Bangladesh address fields (division, district, area/thana, address, phone required), order notes.
- **P0** Payment: **Cash on Delivery**. **P1:** bKash / Nagad / SSLCommerz or another local gateway (confirm with owner).
- **P0** Shipping: flat rate (৳80 today), configurable by zone (Dhaka vs outside Dhaka) with an optional free-shipping threshold.
- **P0** Order confirmation page plus email and SMS notification.
- **P1** Customer account: orders, addresses, wishlist, quote history, training bookings.
- **P1** Coupons.

### 11.4 Services and lead flows
- **P0** Services hub plus detail pages for **Rental**, **Service & Support** (AMC / PMC / Technical Backup), **Barista Hire**, **Café/HoReCa Setup Consulting** (new; already promised in the About copy).
- **P0** One **request form** per service, with the fields improved:
  - Rental: event or business type, start date, duration, machine (from the managed rental fleet), grinder, barista needed (Y/N), expected cups per day, location.
  - Service: brand, model, serial number, issue description, photo upload, preferred visit date.
- **P0** **Training hub** at `/barista-training/`:
  - Course cards (title, level, duration, sessions, price, image), course detail pages (the CTH page structure is the template), upcoming schedule and seats.
  - Booking with date and time slot from managed schedules. **P1:** online payment or deposit.
- **P0** Distributor / sub-dealer application.
- **P0** Contact page with form, map, hours, phones, email.
- **P0** Every form shows a success message and sends an email to staff and an acknowledgement to the user, and every submission is stored in the Leads inbox. Spam protection uses a honeypot plus Turnstile or reCAPTCHA. Phone fields are `tel` and validated for BD formats (`01XXXXXXXXX` / `+8801…`).

### 11.5 Content
- **P0** Home page built from **managed sections** (§12.3), in the current order.
- **P0** About (story, founder, why us, stats, partners).
- **P0** Events: a list of editions plus a detail page per event (date, venue, map, gallery, highlights, brands showcased).
- **P1** Blog / Journal: guides, buying advice, brewing content, news, with categories and authors.
- **P0** Legal pages: Privacy, Terms, Returns & Warranty, Shipping & Delivery.
- **P1** Downloads / brochure library.
- **P1** Client logos and **testimonials / case studies** (café installations). These are currently missing and are high value for a B2B site.

### 11.6 Non-functional
- Core Web Vitals: LCP < 2.5 s on 4G and CLS < 0.1. JS on content pages under 150 KB.
- WCAG 2.2 AA: allow zoom, keyboard-operable mega menu and modals, alt text required in the admin panel, sufficient contrast. Body text `#777` on white fails for small text; darken it to about `#5f6368`.
- SEO: server-rendered pages, clean URLs (keep the current product and category paths), canonical tags, JSON-LD (Organization, LocalBusiness, Product with `offers` or `priceSpecification` "on request", BreadcrumbList, Course for training, Event for festivals, FAQPage), XML sitemaps, OG images.
- Security: admin behind authentication with 2FA, rate-limited form endpoints, no public user enumeration, CSP, HSTS.
- Images: an image pipeline with AVIF/WebP, responsive sizes and focal-point cropping.

---

## 12. Rebuild: admin panel specification

Everything visible on the public site must be editable here, with no code deploys for content.

### 12.1 Roles and permissions
| Role | Access |
|---|---|
| Super Admin | Everything, including settings, users, integrations and redirects |
| Store Manager | Products, inventory, prices, orders, customers, coupons |
| Sales / Leads | Leads inbox, quotes, customers (read), products (read) |
| Content Editor | Pages, home sections, blog, events, media, menus, SEO fields |
| Training Coordinator | Courses, schedules, bookings, CTH sign-ups |
| Service Coordinator | Service requests, rental requests, service contracts |

The panel keeps an audit log of who changed what and when, plus 2FA, password reset and session management.

### 12.2 Catalogue management
- **Products:** CRUD, draft/publish/schedule, duplicate, bulk edit (price, stock, category, brand, pricing mode), CSV import/export.
  - Fields: name, slug, SKU, brand, categories, segments, family (spec template), pricing mode, price, sale price with schedule, stock status and quantity, low-stock threshold, badge override, short description, long description (rich text), features list, spec values, gallery (ordered, alt text required, hover image flag), downloads, related and paired products, SEO (title, description, OG image, canonical), visibility.
- **Variants:** attribute matrix (e.g. Size × Grind) with price, stock and image per variant.
- **Spec templates per family** (Espresso Machine, Grinder, Roaster, Bean-to-Cup, Coffee Beans, Syrup/Sauce/Powder, Blender, Furniture, Accessory): define spec groups ("Performance & Capacity", "Dimensions & Weight", "Electrical & Power"…), fields (type, unit, show in at-a-glance, filterable, comparable). For beans, the 5-axis flavour profile plus roast level, origin, region, process and taste notes.
- **Categories:** tree editor with drag-and-drop ordering. Each category has a hero image, title, description (rich text, SEO), icon, mega-menu visibility and featured flag.
- **Brands:** name, logo (SVG/PNG), hero banner, story, country, "Official Distributor" toggle, website, order.
- **Segments / use-cases:** Commercial, OCS, Home + Prosumer, Manual, etc.
- **Inventory overview:** out-of-stock and low-stock list with bulk restock.
- **Media library:** folders and tags, alt text, focal point, replace file while keeping URLs, usage finder.

### 12.3 Site content management
- **Home page builder:** an ordered list of section blocks. Each block can be toggled on or off and reordered:
  - Hero Slides: image (desktop and mobile), alt, link, brand, start and end dates.
  - Category Tiles.
  - Service Promos.
  - Product Row: source is a category, brand, segment or manual pick; limit; "load more" toggle.
  - Feature Block: image, title, text, button (used for beans).
  - CTA Banner (used for training).
  - Stats Counters: value, suffix, label.
  - Logo Strip (partners).
  - Testimonials.
  - Contact CTA.
- **Pages:** the same block system for About, Services, Rental, Service & Support, Distributor, Contact and Legal. Blocks include rich text, image + text, cards grid, checklist, FAQ accordion, fact tiles, persona cards, numbered modules, form embed, map, gallery and video.
- **Navigation editor:** header mega menu (columns, links, featured category or product cards), footer columns, mobile menu, bottom toolbar.
- **Global settings:** company name, logo variants, favicon, top-bar message, phones (main, events), email, address, map coordinates, opening hours, social links, WhatsApp (number, label, prefilled text, schedule), currency display, default OG image.
- **Events:** CRUD for festival editions (title, dates, venue, map link, hotline, highlights, gallery, brands showcased).
- **Blog:** posts, categories, authors, featured image, SEO, scheduling.
- **Testimonials and Clients:** logo, name, quote, person, project photos.

### 12.4 Leads and CRM inbox (central)
- All form submissions in one inbox: contact, product quote, rental, service, training booking, CTH sign-up, distributor and consulting.
- Columns: type, name, company, phone, email, product or service, created, status, assignee.
- **Pipeline statuses:** New → Contacted → Quoted → Won / Lost (with reason).
- Notes, activity timeline, attachments (quote PDF), and one-click **WhatsApp / call / email** buttons.
- **Quote builder** (P1): pick products and quantities, set prices and validity, generate a branded PDF, and email or WhatsApp it. A won quote converts to an order.
- Filters, search, CSV export, email notifications per form type to configurable recipients, and SLA highlighting for leads more than 24 h old.
- **Form builder** (P1): edit fields, labels, options (e.g. the rental fleet and service types), required flags and notification emails without code.

### 12.5 Orders and commerce
- Orders list and detail, with statuses Pending, Confirmed, Processing, Out for delivery, Delivered, Cancelled and Returned. Covers COD collection, invoice and packing-slip PDF, notes, and status-change emails and SMS.
- Shipping zones and rates. Payment methods (COD now, gateways later). Coupons. Tax settings (none today).
- Customers: profile, orders, quotes, bookings.

### 12.6 Services and training operations
- **Rental fleet:** machines and grinders available for rent (which feed the rental form), availability calendar (P2), rental bookings.
- **Service contracts:** AMC/PMC records per customer (machine, serial, start and end date, visit schedule, reminders); service tickets from requests.
- **Training:**
  - Courses: title, slug, level, duration, sessions, price, outcomes, modules, FAQ, accreditation fields (qualification number, credits, GLH/TQT).
  - Schedules: date, time slot, trainer, capacity, seats left.
  - Bookings: attendee details, payment status, attendance, certificate issued.
  - Waitlist.

### 12.7 SEO and marketing
- Per-entity SEO fields; global title templates.
- **Redirect manager** (301/302/410), seeded with the map in §15. 404 log with a "create redirect" action.
- Sitemap control; robots.txt editor.
- Integration settings: GA4 ID, Meta Pixel ID (plus optional Conversions API), Google Search Console verification, WhatsApp, SMTP or email provider, SMS gateway.

### 12.8 Dashboard
- KPI cards: new leads (7 and 30 days) by type, open quotes, orders and revenue, upcoming training sessions with seats, low stock, and 404 hits.

---

## 13. Rebuild: data model

Core entities and key fields. Relations are noted with →.

```
Brand(id, name, slug, logo, banner, story, country, isOfficialDistributor, order, seo)
Category(id, parentId→Category, name, slug, heroImage, description, icon, order, showInMenu, seo)
Segment(id, name, slug)                          -- Commercial, OCS, Home+Prosumer, Manual…
SpecTemplate(id, family, groups[{name, fields[{key,label,type,unit,atGlance,filterable,comparable}]}])
Product(id, name, slug, sku, brandId→Brand, familyId→SpecTemplate, pricingMode[priced|quote|both],
        price, salePrice, saleFrom, saleTo, stockStatus, stockQty, lowStock, badge,
        shortDesc, longDesc, features[], specs{key:value}, flavourProfile{aroma,balance,sweetness,acidity,body},
        roastLevel, origin, region, tastingNotes, status, publishedAt, seo)
ProductCategory(productId, categoryId)   ProductSegment(productId, segmentId)
ProductImage(productId, mediaId, order, isHover, alt)
ProductVariant(id, productId, attributes{size,grind}, sku, price, salePrice, stockQty, mediaId)
ProductRelation(productId, relatedId, type[related|paired|upsell])
Download(id, productId, mediaId, title, kind[brochure|manual|spec])
Media(id, url, mime, width, height, alt, focalPoint, folder)

Customer(id, name, email, phone, company, addresses[])
Order(id, number, customerId, items[], subtotal, shipping, discount, total, paymentMethod,
      paymentStatus, status, shippingAddress, notes, attribution{source,medium,campaign})
Coupon(...)  ShippingZone(id, name, regions[], rates[])

Lead(id, type[contact|product_quote|rental|service|training|cth|distributor|consulting],
     name, phone, email, company, address, payload{…form-specific…}, productId?, courseId?,
     status, assigneeId, notes[], source{page,utm}, createdAt)
Quote(id, leadId, items[], validity, total, pdfMediaId, status)

RentalAsset(id, name, kind[machine|grinder], productId?, active)
ServiceContract(id, customerId, type[AMC|PMC|TECH], machine, serial, start, end, visits[])
Course(id, title, slug, level, durationText, sessions, sessionHours, price, accreditation{body,qualNo,credits,glh,tqt},
       outcomes[], modules[], faqs[], personas[], image, seo)
CourseSchedule(id, courseId, date, timeSlot, trainer, capacity, seatsTaken)
Booking(id, scheduleId, leadId/customerId, attendees, paymentStatus, attendance, certificateNo)

Event(id, title, slug, startDate, endDate, venue, mapUrl, hotline, summary, highlights[], gallery[], brandIds[])
Post(id, title, slug, excerpt, body, cover, categoryIds, authorId, publishedAt, seo)
Page(id, slug, title, blocks[], seo)          HomeSection(id, type, order, enabled, config{})
HeroSlide(id, image, mobileImage, alt, link, brandId, order, startAt, endAt)
Testimonial(id, quote, person, role, company, logo, photo)
ClientLogo(id, name, logo, url, order)
Stat(id, value, suffix, label, order)
Menu(id, location[header|footer|mobile|toolbar], items tree)
Settings(singleton: contact, socials, whatsapp, topBar, integrations, shipping defaults)
Redirect(from, to, code)   AuditLog(userId, entity, action, diff, at)
User(id, name, email, role, 2fa)
```

---

## 14. Rebuild: recommended architecture

This is a recommendation; the decision belongs to the person doing the rebuild.

- **Frontend:** **Next.js** (App Router, React Server Components, ISR or on-demand revalidation). Server rendering for SEO, with image optimisation built in.
- **Admin and CMS:** **Payload CMS 3**. It runs inside the same Next.js app, has typed collections that map directly to §13, and comes with access control per role, drafts and versions, a media library with focal points, a blocks field for the home and page builders, a form builder plugin, an SEO plugin and a redirects plugin. This removes most of the work of building an admin panel from scratch. Alternatives: Strapi or Directus with a separate Next.js frontend, or a fully custom admin (most work).
- **Database:** PostgreSQL.
- **Commerce:** build the light commerce in Payload (collections for orders, carts and shipping zones). The volume is small: about 17 priced SKUs and COD. Alternatively, run Medusa.js headless if large-scale e-commerce is planned.
- **Storage and CDN:** S3-compatible object storage (Cloudflare R2) plus Cloudflare in front, since Cloudflare is already in use.
- **Email:** Resend, Postmark or the existing M365 over SMTP. **SMS:** a local BD SMS gateway for order and lead acknowledgements.
- **Search:** Postgres full-text search to start; Meilisearch or Typesense if typo tolerance or facets need it.
- **Analytics:** GA4 and Meta Pixel behind consent. Conversion events: `generate_lead` (per form type), `add_to_cart`, `begin_checkout`, `purchase`, `whatsapp_click`, `phone_click`.
- **Migration:** scripts that read [`research/raw/store_products.json`](research/raw/store_products.json) and the other dumps, download the images, parse the free-text specs into spec templates (with manual review), and seed brands, categories and segments.

---

## 15. SEO, migration and redirect map

**Keep these URL patterns unchanged:** `/product/{slug}/`, `/product-category/{path}/`, `/about-us/`, `/contact/`, `/services/`, `/coffee-machine-rental/`, `/service-support/`, `/events/`, `/distributor/`, `/blog/`, the blog post slug, `/cart/`, `/checkout/`, `/my-account/`, `/shop/`.

**301 redirects:**

| From | To |
|---|---|
| `/barista-training/` | New training hub (keep this URL **as** the hub) |
| `/book-your-course-for-barista-training/` | `/barista-training/#book` |
| `/book-your-course-for-cth-accrediated-barista-training/`, `/sign-up-for-cth-barista-skills-course/` | `/cth/` (or `/barista-training/cth-level-2-award-in-barista-skills/`) |
| `/coffee-machine-rental-quotation/` | `/coffee-machine-rental/#quote` |
| `/service-and-support-quotation/` | `/service-support/#quote` |
| `/wishlist-2/` | `/wishlist/` |
| `/astoria-machines/` | `/product-category/coffee-machines/astoria/` |
| `/hollywood/` | `/product/astoria-hollywood/` |
| `/core600/` | `/product/astoria-core600-espresso-machine/` |
| `/tanya-r/` | `/product/astoria-tanya-r/` |
| `/greta/` | `/product/astoria-greta-espresso-machine/` |
| `/cime-coffee-machines/` | `/product-category/coffee-machines/cime/` |
| `/c0-00/` | `/product/cime-co-00/` |
| `/c0-02/` | `/product/cime-co-02-espresso-machine/` |
| `/c0-03-neo/` | `/product/cime-co-03-neo/` |
| `/c0-05/` | `/product/cime-co-05-espresso-machine/` |
| `/faema-coffee-machines/`, `/faema-machines-2/` | `/product-category/coffee-machines/faema-coffee-machines/` |
| `/e98up-a-2/` | `/product/faema-e98up-a-2-espresso-machine/` |
| `/president-thermosifonic-a-2/` | `/product/faema-president-thermosiphonic-a-2/` |
| `/prestige-a-1/` | `/product/faema-prestige-a-1-espresso-machine/` |
| `/prestige-a-2/` | `/product/faema-prestige-a-2-espresso-machine/` |
| `/prestige-a-2-compact/` | `/product/faema-prestige-a-2-compact-espresso-machine/` |
| `/faema-grinders/`, `/product-category/coffee-grinders/faema-grinders/` | `/product-category/coffee-grinders/faema-coffee-grinders/` |
| `/touchmatch-black-eu/` | `/product/touchmatch-black-eu/` |
| `/gaggia-machines/` | `/product-category/coffee-machines/gaggia/` |
| `/gaggia-classic-evo/` | `/product/gaggia-classic-evo-espresso-machine/` |
| `/gaggia-codorna-prestige/` | `/product/gaggia-cadorna-prestige/` |
| `/gaggia-magneta-prestige/` | `/product/gaggia-magenta-prestige/` |
| `/gaggia-naviglio-milk/` | `/product/gaggia-naviglio-milk-espresso-machine/` |
| `/jetinno-machines/` | `/product-category/coffee-machines/jetinno/` |
| `/jetinno-jl30/` | `/product/jetinno-jl30-fully-automatic-coffee-machine/` |
| `/mazzer-grinders/`, `/mini/` | `/product-category/coffee-grinders/mazzer-grinders/` |
| `/major/` | `/product/mazzer-major-coffee-grinder/` |
| `/mini-a/` | `/product/mazzer-mini-a-coffee-grinder/` |
| `/mini-b/` | `/product/mazzer-mini-b-coffee-grinder/` |
| `/mini-filter/` | `/product/mazzer-mini-filter-coffee-grinder/` |
| `/super-jolly/` | `/product/mazzer-super-jolly/` |
| `/super-jolly-v-pro/` | `/product/mazzer-super-jolly-v-pro/` |
| `/rok-machines/` | `/product-category/coffee-machines/rok/` |
| `/espressogc/` | `/product/rok-espressogc-manual-espresso-machine/` |
| `/victoria-arduino-coffee-machines/` | `/product-category/coffee-machines/victoria-arduino/` |
| `/e1-prima/` | `/product/victoria-arduino-e1-prima-espresso-machine/` |
| `/white-eagle-leva/` | `/product/white-eagle-leva-espresso-machine/` |
| `/victoria-arduino-grinders/` | `/product-category/coffee-grinders/victoria-arduino-coffee-grinders/` |
| `/mdxs/` | `/product/victoria-arduino-mdxs/` |
| `/e1-prima-atom/` | `/product/e1-prima-atom/` |
| `/wpm-grinders/`, `/product-category/coffee-grinders/wpm-grinders/` | `/product-category/coffee-grinders/wpm-coffee-grinders/` |
| `/wpm-zd-15/` | `/product/wpm-zd-15/` |
| `/product-category/coffee-grinders/gemilai-grinders/` | `/product-category/coffee-grinders/gemilai-coffee-grinders/` |
| `/product-category/coffee-machines/faema/` | `/product-category/coffee-machines/faema-coffee-machines/` |
| `/product-category/coffee-accessories-2/…` | `/product-category/cafe-tools-accessories/coffee-accessories/` (after merging) |
| `/product-tag/*` | Matching product (tags are 1:1 with products) |
| `/portfolio/*`, `/project-cat/*`, `/testing/`, `/listings/`, `/f1bd/`, `/category/{demo cats}/` | **410 Gone** |
| `/kaleido-…-machine-2` (duplicate product) | The canonical Kaleido M2 PRO |

**Before launch:**
- Crawl the old site and confirm every 200 URL either maps 1:1 or redirects.
- Keep the GA4 property and Meta Pixel IDs.
- Resubmit sitemaps in Search Console.
- Watch the 404 log for 30 days.

---

## 16. Identity preservation checklist

The rebuild must keep all of the following:

- [ ] **Name and mark:** "Smith's" wordmark with the **blue "i" glyph** and the sparkle apostrophe. Favicon is the "i".
- [ ] **Royal blue `#0D54A1` and navy `#091D35`** as the primary UI colours, set against dark, warm coffee photography.
- [ ] **Square-cornered**, crisp, engineered UI (no rounded "startup" look). The pressed-lip accent buttons.
- [ ] **Poppins**-led typography. Big uppercase promo headings.
- [ ] Blue **top bar** with "Your HoReCa Partner—Just a Call Away!" and the hotline.
- [ ] **"OFFICIAL DISTRIBUTOR {Brand}"** banner system as the home hero.
- [ ] Mega menus organised by brand **and** by use-case (Commercial, OCS, Home + Prosumer, Manual).
- [ ] **"Request A Quote"** as the main conversion on equipment. **WhatsApp chat** on every page.
- [ ] Group-count badges (`1GR`/`2GR`/`3GR`) on machine cards.
- [ ] Spec presentation with at-a-glance chips and grouped specs.
- [ ] Coffee bean **flavour profile** (Aroma, Balance, Sweetness, Acidity, Body).
- [ ] Count-up stats (300 machines / 4,200 hours / 1,100 baristas / 30 brands).
- [ ] Partner logo strip (Grameenphone, UNICEF, British Council, ILO, ADB, BATB, LabAid, ICT Division).
- [ ] Founder's story and the "quiet partner in the background" philosophy.
- [ ] The services trio: **Rent, Service, Train**, plus Barista Hire.
- [ ] CTH Level 2 accreditation details (610/0242/2) and course prices.
- [ ] Coffee Festival Dhaka heritage (2024, 2025, 2026).
- [ ] Voice: "one-stop solution", "under one roof", "from roasting to pouring with love", ✅ checklists.

---

## 17. Open questions for the business owner

1. Is there a **vector logo** and brand guide? Is the sparkle apostrophe intentional?
2. What is the relationship with **Kiva Han** (café, academy, beans) and **Dr. Coffee BD**? Should they appear on the site?
3. Should equipment **prices stay hidden** (quote-only)? Or should we show "from ৳…" ranges, or prices for some home and prosumer machines?
4. Which **payment gateways** are wanted (bKash, Nagad, SSLCommerz, card)? Should training courses be payable online?
5. Shipping: keep the flat ৳80, or charge differently inside and outside Dhaka? What about free-shipping thresholds and heavy-equipment delivery and installation fees?
6. Does the **wider HoReCa scope** (ovens, refrigeration, dishwashers, water systems, consulting) need catalogue sections and project case studies now?
7. Do the brands in the hero banners that are missing from the catalogue (**Slayer, Conti, Mey Café, JTC banners**) and the brands named in the blog (La Pavoni, Wega, ECM, Profitec, Eureka, Macap, Niche, Baratza, Necta, Flair…) need product listings?
8. Which **rental fleet** is current? Astoria Tanya, CMA and VBM Lollo are listed, but none of them are catalogue products.
9. Correct training **time slots** (11:00 AM?), schedule frequency, trainer names, and certificate process for the in-house courses.
10. Bangla language: needed at launch or later?
11. LinkedIn, YouTube or TikTok profiles to link? Is the Facebook handle "smithsdesigns" still correct?
12. Should the compare feature be kept? (It is useful for machines and grinders.)
13. Who receives each lead type by email or WhatsApp, and is an SMS gateway already contracted?
14. Should blog comments stay open?
15. Can you provide testimonials and installation photos (cafés, hotels, offices) for social proof?

---

## Appendix A: full product inventory

Generated from the live Store API on 24 November 2026. The full fields (descriptions, images, attributes, variations) are in [`research/raw/store_products.json`](research/raw/store_products.json).
Columns: name · slug · type · price (BDT) · stock.


### Astoria › Coffee Machines (9)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Astoria AB200 Espresso Machine | `astoria-ab200-espresso-machine` | simple | Quote | In stock |
| Astoria Calypso Double Group Espresso Machine | `astoria-calypso-double-group-espresso-machine` | simple | Quote | In stock |
| Astoria Calypso Three Group Espresso Machine | `astoria-calypso-three-group-espresso-machine` | simple | Quote | In stock |
| Astoria Core 200 Double Group Commercial Espresso Machine | `astoria-core-200-double-group` | simple | Quote | In stock |
| Astoria Core600 Espresso Machine | `astoria-core600-espresso-machine` | simple | Quote | In stock |
| Astoria Greta Espresso Machine | `astoria-greta-espresso-machine` | simple | Quote | In stock |
| Astoria Hollywood Espresso Machine | `astoria-hollywood` | simple | Quote | In stock |
| Astoria Tanya R Double Group Espresso Machine | `astoria-tanya-r` | simple | Quote | In stock |
| Astoria Tanya R Single Group Espresso Machine | `astoria-tanya-r-espresso-machine` | simple | Quote | In stock |

### Blenders (1)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| JTC Omniblend with OmniShield (TM 800AQ) | `jtc-omniblend-with-omnishield-tm-800aq` | simple | Quote | In stock |

### Cafe Furniture (3)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Table Base (SF-TB 160) | `sf-tb-160` | simple | Quote | Out of stock |
| Table Base (SF-TB 195) | `table-base-sf-tb-195` | simple | Quote | Out of stock |
| Table Base (SF-TB 210) | `table-base-sf-tb-210` | simple | Quote | In stock |

### Catcher Gourmet › Powder (6)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Bellagio Chocolate Powder | `bellagio-chocolate-powder` | simple | Quote | In stock |
| Classic Chocolate Powder | `classic-chocolate-powder` | simple | Quote | In stock |
| Creme Chocolate Powder | `creme-chocolate-powder` | simple | Quote | In stock |
| Frappe Mix Powder | `frappe-mix-powder` | simple | Quote | In stock |
| Vanilla Mix Powder | `vanilla-mix-powder` | simple | Quote | In stock |
| Yogurt Mix Powder | `yogurt-mix-powder` | simple | Quote | In stock |

### Catcher Gourmet › Sauce (10)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Black Sugar Sauce | `black-sugar-sauce` | simple | Quote | In stock |
| Blueberry Fruity Sauce | `blueberry-fruity-sauce` | simple | Quote | In stock |
| Caramel Sauce | `caramel-sauce` | simple | Quote | In stock |
| Chocolate Sauce | `chocolate-sauce` | simple | Quote | In stock |
| Earl Grey Sauce | `earl-grey-sauce` | simple | Quote | In stock |
| Mango Fruity Sauce | `mango-fruity-sauce` | simple | Quote | In stock |
| Peach Fruity Sauce | `peach-fruity-sauce` | simple | Quote | In stock |
| Pink Guava Fruity Sauce | `pink-guava-fruity-sauce` | simple | Quote | In stock |
| Strawberry Fruity Sauce | `strawberry-fruity-sauce` | simple | Quote | In stock |
| White Chocolate Sauce | `white-chocolate-sauce` | simple | Quote | In stock |

### Ceado › Coffee Grinders (3)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Ceado Leon 700 PFA Coffee Grinder | `ceado-leon-700-pfa-coffee-grinder` | simple | Quote | In stock |
| Ceado Leon 800 PFA Coffee Grinder | `ceado-leon-800-pfa-coffee-grinder` | simple | Quote | In stock |
| Ceado Rev Steel Coffee Grinder | `ceado-rev-steel-coffee-grinder` | simple | Quote | In stock |

### Ceado › Coffee Grinders › Malkonig (2)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Malkonig E65W GbS Coffee Grinder | `malkonig-e65w-gbs-coffee-grinder` | simple | Quote | In stock |
| Malkonig EK43 Coffee Grinder | `malkonig-ek43-coffee-grinder` | simple | Quote | In stock |

### Cime › Coffee Machines (7)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Cime CO-00 | `cime-co-00` | simple | Quote | In stock |
| CIME CO-02 Espresso Machine | `cime-co-02-espresso-machine` | simple | Quote | In stock |
| Cime CO-03 NEO Double Group | `cime-co-03-neo` | simple | Quote | In stock |
| Cime CO-03 NEO Single Group | `cime-co-03-neo-single-group` | simple | Quote | In stock |
| CIME CO-05 Espresso Machine | `cime-co-05-espresso-machine` | simple | Quote | In stock |
| CIME LUNA SB20 TIMER 1GP | `cime-luna-sb20-timer-1gp` | simple | Quote | In stock |
| CIME LUNA SB20 TIMER 2GP | `cime-luna-sb20-timer-2gp` | simple | Quote | In stock |

### Coffee Accessories (26)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Astoria Coffee Tamper | `astoria-coffee-tamper` | simple | Quote | Out of stock |
| Astoria Milk Pitcher | `astoria-milk-pitcher` | variable | Quote | In stock |
| Chocolate Powder Shaker | `chocolate-powder-shaker` | simple | Quote | Out of stock |
| Coffee Plunger | `coffee-plunger` | simple | Quote | Out of stock |
| Coffee Portafilter Plane Basket | `coffee-portafilter-plane-basket` | simple | Quote | Out of stock |
| Coffee Stencils | `coffee-stencils` | simple | Quote | Out of stock |
| Coffee Tamper (Aluminium) | `coffee-tamper-aluminium` | simple | Quote | Out of stock |
| Coffee Tamper (Black) | `coffee-tamper-black` | simple | Quote | Out of stock |
| Coffee Tamper (Silver) | `coffee-tamper-silver` | simple | Quote | Out of stock |
| Commercial Coffee Filter Paper | `commercial-coffee-filter-paper` | simple | Quote | Out of stock |
| Digital Timer | `digital-timer` | simple | Quote | Out of stock |
| Espresso Machine Cleaner (Cafiza) | `espresso-machine-cleaner-cafiza` | simple | Quote | Out of stock |
| Espresso Machine Cleaning Brush | `espresso-machine-cleaning-brush` | simple | Quote | Out of stock |
| French Press Silver | `french-press-silver` | variable | Quote | Out of stock |
| Hario 0.36 L Borosilicate Glass Coffee V60-02 Range Server | `hario-0-36-l-borosilicate-glass-coffee-v60-02-range-server` | simple | Quote | Out of stock |
| Kalita Wave 155 – Stainless Steel Dripper | `kalita-wave-155-stainless-steel-dripper` | simple | Quote | Out of stock |
| Knock Box | `knock-box` | simple | Quote | Out of stock |
| Milk Pitcher -Large | `milk-pitcher-large` | simple | Quote | Out of stock |
| Milk Pitcher Small | `milk-pitcher-small` | simple | Quote | Out of stock |
| Mini Kitchen Scale | `mini-kitchen-scale` | simple | Quote | Out of stock |
| Moka Pot | `moka-pot` | simple | Quote | Out of stock |
| Shot Glass | `shot-glass` | simple | Quote | Out of stock |
| Stainless Steel Pour Over Kettle | `stainless-steel-pour-over-kettle` | simple | Quote | Out of stock |
| Tamper Holder | `tamper-holder` | simple | Quote | Out of stock |
| Tampering Corner Mat | `tampering-corner-mat` | simple | Quote | Out of stock |
| Thermometer | `thermometer` | simple | Quote | Out of stock |

### Coffee Accessories › Coffee Brewing Equipment (1)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Manual Coffee Grinder with Conical Burr / Compact & Portable Hand Grinder | `manual-coffee-grinder-with-conical-burr-compact-portable-hand-grinder` | simple | 5,000 (was 5,500) | In stock |

### Coffee Beans (1)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| India Monsoon | `india-monsoon` | variable | 1,100 – 3,500 | Out of stock |

### Coffee Beans › Coffee Blends (3)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Barista Blend | `barista-blend` | variable | 850 – 1,450 | In stock |
| Cà Phê Blend | `ca-phe-blend` | variable | 990 – 3,190 | Out of stock |
| Classic Mago | `classic-mago` | variable | 1,080 – 3,630 | In stock |

### Coffee Beans › Single Origin (12)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Arabica Aceh Gayo | `arabica-aceh-gayo` | variable | 1,000 – 1,800 | Out of stock |
| Arabica Hulu Banana | `arabica-hulu-banana` | variable | 1,000 – 1,800 | Out of stock |
| Arabica Malino | `arabica-malino` | variable | 1,000 – 1,800 | Out of stock |
| Arabica Tojara | `arabica-tojara` | variable | 1,000 – 1,800 | Out of stock |
| Brazil Arabica | `brazil-arabica` | variable | 1,100 – 1,980 | In stock |
| Colombia Decaf | `colombia-decaf` | variable | 1,100 – 1,980 | In stock |
| Costa Rica | `costa-rica` | variable | 1,300 – 2,340 | In stock |
| Ethiopia | `ethiopia` | variable | 1,100 – 1,980 | In stock |
| Guatemala | `guatemala` | variable | 1,300 – 2,500 | In stock |
| Monsoon Malabar | `monsoon-malabar` | variable | 1,100 – 1,980 | Out of stock |
| Robusta Lampung | `robusta-lampung` | variable | 1,000 – 1,800 | Out of stock |
| Robusta Tojara | `robusta-tojara` | variable | 1,000 – 1,800 | Out of stock |

### Coffee Brewers (1)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Bean Seeker C1 Cold Drip Coffee Brewer | `bean-seeker-c1-cold-drip-coffee-brewer` | simple | Quote | In stock |

### Coffee Grinders › Faema (1)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Touch&Match Black EU coffee grinder | `touchmatch-black-eu` | simple | Quote | In stock |

### Coffee Grinders › Fiorenzato (1)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Fiorenzato F4 Evo Coffee Grinder | `fiorenzato-f4-evo-coffee-grinder` | simple | Quote | In stock |

### Coffee Grinders › Gemilai (1)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Gemilai G9015A Coffee Grinder | `gemilai-g9015a-coffee-grinder` | simple | Quote | In stock |

### Coffee Grinders › Mazzer (6)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Mazzer Major Coffee Grinder | `mazzer-major-coffee-grinder` | simple | Quote | In stock |
| Mazzer Mini A Coffee Grinder | `mazzer-mini-a-coffee-grinder` | simple | Quote | In stock |
| Mazzer Mini B coffee grinder | `mazzer-mini-b-coffee-grinder` | simple | Quote | In stock |
| Mazzer Mini Filter Coffee Grinder | `mazzer-mini-filter-coffee-grinder` | simple | Quote | In stock |
| Mazzer Super Jolly Coffee Grinder | `mazzer-super-jolly` | simple | Quote | In stock |
| Mazzer Super Jolly V Pro Coffee Grinder | `mazzer-super-jolly-v-pro` | simple | Quote | In stock |

### Coffee Grinders › Otto (1)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Otto Siena 65 Coffee Grinder | `otto-siena-65-coffee-grinder` | simple | Quote | In stock |

### Coffee Grinders › Victoria Arduino (2)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| E1 Prima Atom coffee grinder | `e1-prima-atom` | simple | Quote | In stock |
| Victoria Arduino MDXS Coffee Grinder | `victoria-arduino-mdxs` | simple | Quote | In stock |

### Coffee Grinders › Wpm (1)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| WPM ZD-15 Coffee Grinder | `wpm-zd-15` | simple | Quote | In stock |

### Coffee Machines › DG Lab (2)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| DG LAB 100 Double Group Commercial Espresso Machine | `dg-lab-100-double-group-commercial-espresso-machine` | simple | Quote | In stock |
| DG LAB 100 Single Group Commercial Espresso Machine | `dg-lab-100-single-group-commercial-espresso-machine` | simple | Quote | In stock |

### Coffee Machines › Faema (5)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Faema E98UP A/2 Espresso Machine | `faema-e98up-a-2-espresso-machine` | simple | Quote | In stock |
| Faema President Thermosiphonic A/2 Espresso Machine | `faema-president-thermosiphonic-a-2` | simple | Quote | In stock |
| Faema Prestige A/1 Espresso Machine | `faema-prestige-a-1-espresso-machine` | simple | Quote | In stock |
| Faema Prestige A/2 Compact Espresso Machine | `faema-prestige-a-2-compact-espresso-machine` | simple | Quote | In stock |
| Faema Prestige A/2 Espresso Machine | `faema-prestige-a-2-espresso-machine` | simple | Quote | In stock |

### Coffee Machines › Gaggia (4)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Gaggia Cadorna Prestige Super-Automatic Espresso Machine | `gaggia-cadorna-prestige` | simple | Quote | In stock |
| Gaggia Classic EVO Espresso Machine | `gaggia-classic-evo-espresso-machine` | simple | Quote | In stock |
| Gaggia Magenta Prestige Super-Automatic Espresso Machine | `gaggia-magenta-prestige` | simple | Quote | In stock |
| Gaggia Naviglio Milk Espresso Machine | `gaggia-naviglio-milk-espresso-machine` | simple | Quote | In stock |

### Coffee Machines › Gemilai (3)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Gemilai G3111A Single Group Commercial Espresso Machine | `gemilai-g3111a-single-group-commercial-espresso-machine` | simple | Quote | In stock |
| Gemilai G3120C Double Group Commercial Espresso Machine | `gemilai-g3120c-double-group-commercial-espresso-machine` | simple | Quote | In stock |
| Gemilai G3145 Single Group Commercial Espresso Machine | `gemilai-g3145-single-group-commercial-espresso-machine` | simple | Quote | In stock |

### Coffee Machines › Jetinno (1)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Jetinno JL30 Fully Automatic Coffee Machine | `jetinno-jl30-fully-automatic-coffee-machine` | simple | Quote | In stock |

### Coffee Machines › Rocket (2)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Rocket Boxer Shot Timer Alto Single Group Commercial Espresso Machine | `rocket-boxer-shot-timer-alto-single-group-commercial-espresso-machine` | simple | Quote | In stock |
| Rocket Boxer Shot Timer Double Group Commercial Espresso Machine | `rocket-boxer-shot-timer-double-group-commercial-espresso-machine` | simple | Quote | In stock |

### Coffee Machines › Rok (1)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| ROK EspressoGC Manual Espresso Machine | `rok-espressogc-manual-espresso-machine` | simple | Quote | In stock |

### Coffee Machines › Victoria Arduino (2)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Victoria Arduino E1 Prima Espresso Machine | `victoria-arduino-e1-prima-espresso-machine` | simple | Quote | In stock |
| White Eagle Leva Espresso Machine | `white-eagle-leva-espresso-machine` | simple | Quote | In stock |

### Coffee Machines › XLVI (1)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| XLVI Electronic Steamhammer Double Group Commercial Espresso Machine | `xlvi-electronic-steamhammer-double-group-commercial-espresso-machine` | simple | Quote | In stock |

### Coffee Roasters (6)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Electric 1kg Commercial Mini Coffee Roaster Machine | `electric-1kg-commercial-mini-coffee-roaster-machine` | simple | Quote | In stock |
| K3 Coffee Roaster 500g Widely Commercial Use | `k3-coffee-roaster-500g-widely-commercial-use` | simple | Quote | In stock |
| K3 Coffee Roaster Professional And Automatic For Home Bar Office Cafe | `k3-coffee-roaster-professional-and-automatic-for-home-bar-office-cafe` | simple | Quote | In stock |
| K3 Coffee Roaster Small Professional Commercial Use With Simple Operation | `k3-coffee-roaster-small-professional-commercial-use-with-simple-operation` | simple | Quote | In stock |
| Sniper M2 Coffee Bean Roaster 800w Home Use Commercial Mini Type | `sniper-m2-coffee-bean-roaster-800w-home-use-commercial-mini-type` | simple | Quote | In stock |
| Sniper M2 Coffee Bean Roaster Machine Popular For Coffee Shop And Studio | `sniper-m2-coffee-bean-roaster-machine-popular-for-coffee-shop-and-studio` | simple | Quote | In stock |

### Coffee Roasters › Kaleido Sniper M1 Series (1)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Kaleido Sniper M1 Dual System Coffee Roaster with Artisan Control 50-200g | `kaleido-sniper-m1-dual-system-coffee-roaster-with-artisan-control-50-200g` | simple | Quote | In stock |

### Coffee Roasters › Kaleido Sniper M10 Series (3)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| KALEIDO Sniper M10 Dual System Coffee Roaster 300g-1200g Commercial Coffee Roasting Machine | `kaleido-sniper-m10-dual-system-coffee-roaster-300g-1200g-commercial-coffee-roasting-machine` | simple | Quote | In stock |
| KALEIDO Sniper M10 PRO Coffee Roaster 300g-1200g Commercial Smart Coffee Roasting Machine | `kaleido-sniper-m10-pro-coffee-roaster-300g-1200g-commercial-smart-coffee-roasting-machine` | simple | Quote | In stock |
| KALEIDO Sniper M10 STANDARD Coffee Roaster 300g-1200g Commercial Coffee Roasting Machine | `kaleido-sniper-m10-standard-coffee-roaster-300g-1200g-commercial-coffee-roasting-machine` | simple | Quote | In stock |

### Coffee Roasters › Kaleido Sniper M2 Series (4)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| KALEIDO Sniper M2 Dual System Coffee Roaster 50-400g Electric Coffee Roasting Machine | `kaleido-sniper-m2-dual-system-coffee-roaster-50-400g-electric-coffee-roasting-machine` | simple | Quote | In stock |
| KALEIDO Sniper M2 PRO Coffee Roaster 50-400g Electric Coffee Roasting Machine | `kaleido-sniper-m2-pro-coffee-roaster-50-400g-electric-coffee-roasting-machine-2` | simple | Quote | In stock |
| KALEIDO Sniper M2 PRO Coffee Roaster 50-400g Electric Coffee Roasting Machine | `kaleido-sniper-m2-pro-coffee-roaster-50-400g-electric-coffee-roasting-machine` | simple | Quote | In stock |
| KALEIDO Sniper M2 STANDARD Coffee Roaster 50-400g Electric Coffee Roasting Machine | `kaleido-sniper-m2-standard-coffee-roaster-50-400g-electric-coffee-roasting-machine` | simple | Quote | In stock |

### Coffee Roasters › Kaleido Sniper M6 Series (2)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| KALEIDO Sniper M6 Dual System Coffee Roaster 200-700g Electric Coffee Roasting Machine | `kaleido-sniper-m6-dual-system-coffee-roaster-200-700g-electric-coffee-roasting-machine` | simple | Quote | In stock |
| KALEIDO Sniper M6 STANDARD Coffee Roaster 200-700g Electric Coffee Roasting Machine | `kaleido-sniper-m6-standard-coffee-roaster-200-700g-electric-coffee-roasting-machine` | simple | Quote | In stock |

### DaVinci Gourmet › NEW PRODUCTS › REAL FRUIT MIXES (2)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Raspberry | `raspberry` | simple | Quote | In stock |
| White Peach | `white-peach` | simple | Quote | Out of stock |

### DaVinci Gourmet › REAL FRUIT MIXES (4)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Mango | `mango` | simple | Quote | In stock |
| Mix Berries | `mix-berries` | simple | Quote | In stock |
| Passionfruit | `passionfruit` | simple | Quote | In stock |
| Strawberry | `strawberry` | simple | Quote | Out of stock |

### DaVinci Gourmet › SAUCES (5)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Butterscotch | `butterscotch` | simple | Quote | In stock |
| Caramel | `caramel` | simple | Quote | In stock |
| Cheesecake | `cheesecake` | simple | Quote | In stock |
| Chocolate | `chocolate` | simple | Quote | In stock |
| White Chocolate | `white-chocolate` | simple | Quote | Out of stock |

### DaVinci Gourmet › SYRUPS (11)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| European Strawberry | `european-strawberry` | simple | Quote | In stock |
| Fragrant Lychee | `fragrant-lychee` | simple | Quote | In stock |
| Green Apple Campagna | `green-apple-campagna` | simple | Quote | Out of stock |
| Italian Dolce | `italian-dolce` | simple | Quote | Out of stock |
| Lemon | `lemon` | simple | Quote | Out of stock |
| Lemonade Base | `lemonade-base` | simple | Quote | Out of stock |
| Majestic Mango | `majestic-mango` | simple | Quote | Out of stock |
| Menta Cubano | `menta-cubano` | simple | Quote | Out of stock |
| Peach Garden | `peach-garden` | simple | Quote | Out of stock |
| Raspberry Rhapsody | `raspberry-rhapsody` | simple | Quote | Out of stock |
| Tropical Passionfruit | `tropical-passionfruit` | simple | Quote | Out of stock |

### Dr. Coffee (7)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Dr. Coffee C12 Home Bean to Cup Coffee Machine Fully Automatic Touch Screen Espresso Maker | `dr-coffee-c12-home-bean-to-cup-coffee-machine-fully-automatic-touch-screen-espresso-maker` | simple | Quote | In stock |
| Dr. Coffee C15 Fully Automatic Coffee Machine | `dr-coffee-c15-fully-automatic-coffee-machine` | simple | Quote | In stock |
| Dr. Coffee F10 Commercial Automatic Coffee Machine Office Hotel Bean to Cup Coffee Maker | `dr-coffee-f10-commercial-automatic-coffee-machine-office-hotel-bean-to-cup-coffee-maker` | simple | Quote | In stock |
| Dr. Coffee F11 Fully Automatic Coffee Machine Commercial Espresso Coffee Maker | `dr-coffee-f11-fully-automatic-coffee-machine-commercial-espresso-coffee-maker` | simple | Quote | In stock |
| Dr. Coffee F30 Automatic Coffee Machine Commercial Cafe Espresso Maker with Grinder | `dr-coffee-f30-automatic-coffee-machine-commercial-cafe-espresso-maker-with-grinder` | simple | Quote | In stock |
| Dr. Coffee H2-B Bean to Cup Automatic Coffee Espresso Machine Household | `dr-coffee-h2-b-bean-to-cup-automatic-coffee-espresso-machine-household` | simple | Quote | In stock |
| Dr. Coffee SC12-T Milk Cooler | `dr-coffee-sc12-t-milk-cooler` | simple | Quote | In stock |

### Printing & Packaging (1)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Paper Cups | `paper-cups` | simple | Quote | In stock |

### SYRUPS (5)

| Product | Slug | Type | Price | Stock |
|---|---|---|---|---|
| Blue Ocean | `blue-ocean` | simple | Quote | In stock |
| Caramel | `caramel-2` | simple | Quote | In stock |
| French Vanilla | `french-vanilla` | simple | Quote | In stock |
| Hazelnut | `hazelnut` | simple | Quote | Out of stock |
| Vanilla | `vanilla` | simple | Quote | Out of stock |
