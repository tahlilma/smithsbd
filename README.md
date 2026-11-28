# Smith's — storefront and admin (Next.js)

This is a rewrite of smithsbd.com, built from the audit in [`SMITHSBD_SITE_SPEC.md`](SMITHSBD_SITE_SPEC.md).

- **Storefront:** a catalogue of 169 products with quote requests, online checkout (cash on delivery) for coffee beans and other priced items, service and training lead forms, events, a journal and the legal pages.
- **3D home page:** a scroll-driven scene built in code (React Three Fiber). It shows a two-group espresso machine in Smith's blue, an on-demand grinder, a cup and syrup bottles, with a swarm of coffee beans that changes formation from one chapter to the next.
- **Admin (`/admin`):** dashboard, leads and quotes inbox with pipeline status, notes and CSV export, orders, products, categories, brands, training, events, customers and site settings.

## Run it

```bash
npm install
cp .env.example .env.local   # then set ADMIN_PASSWORD and SESSION_SECRET
npm run dev                  # http://localhost:3000
```

Production:

```bash
npm run build && npm start
```

Admin: go to `/admin` and sign in with `ADMIN_PASSWORD`. If you don't set one, the password is `smiths-admin`. **Change it before deploying.**

## Data

All content lives in `data/db.json`, a file-backed store (`src/lib/db.ts`). It is created on first run from `data/db.seed.json`.

- **Edits in `/admin` apply straight away.** Every page renders per request.
- **`npm run seed` rebuilds the catalogue** from the WordPress export in `research/raw/`. Warning: it also wipes all leads, orders and customers.
- **Showcase / Vercel:** set `SHOWCASE=true`. The site is served read-only from `data/db.seed.json` (Vercel's filesystem is read-only); forms, checkout, sign-up and admin saves show a "showcase" notice instead of saving.
- **The store needs one Node server with a persistent disk**, such as a VPS, Railway or Render with a volume. It will not work on serverless hosting. To scale out, replace the two functions in `src/lib/db.ts` with Postgres; nothing else reads the file.
- **Product images are still served from `smithsbd.com/wp-content/uploads`.** Move them to your own storage or CDN before switching off WordPress.

## Stack

| Area | Tool |
|---|---|
| Framework | Next.js 16 (App Router, server actions), React 19, TypeScript |
| Styling | Tailwind CSS v4 with design tokens in `src/app/globals.css` |
| Fonts | Poppins only, as on the original site (one family keeps the font payload small) |
| 3D | three.js, @react-three/fiber and drei. The models are code in `src/components/three/models.tsx`, lit by a CC0 studio HDRI (`public/hdri/studio.hdr`, Poly Haven). Loaded only on the home page; it pauses once you scroll past and lowers its resolution on slow devices. |
| Motion | Lenis smooth scroll plus GSAP ScrollTrigger (`SmoothScroll.tsx`, `home/Story.tsx`) |
| State | zustand: bag, wishlist and compare, persisted in the browser |

## Structure

```
src/app/(site)/        storefront routes (home, shop, product-category/[...], product/[slug], brand/[slug],
                       services, rental, service-support, barista-training, cth, events, about-us, contact,
                       distributor, blog, cart, checkout, order-received, wishlist, compare, my-account, legal)
src/app/admin/         admin login, (panel)/ pages, actions.ts (all admin mutations, each checks the session)
src/app/actions.ts     public server actions: lead forms, checkout, customer accounts
src/lib/               db store, catalogue queries, auth (HMAC-signed cookies, scrypt passwords), types
src/components/three/  3D scene and procedural models
scripts/seed.mjs       WordPress export → db.json
```

The legacy WordPress URLs (old brand and model pages, quote pages, `/wishlist-2`, and so on) redirect with 301s. The mapping is in `next.config.ts`.

## Before launch

- [ ] Set `ADMIN_PASSWORD` and `SESSION_SECRET`.
- [ ] Have the owner or a lawyer review the legal pages (`privacy-policy`, `terms`, `shipping-returns`). They are drafted from how the site works today.
- [ ] Move product images off WordPress.
- [ ] Connect email or SMS notifications for new leads and orders. Today they only show in `/admin`.
- [ ] Get a vector (SVG) logo from Smith's. `src/components/Logo.tsx` is a typeset recreation.
