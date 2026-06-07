# Ironclad Roofing Co. — Cinematic Marketing Website

A production-ready, cinematic marketing site for a fictional Dallas–Fort Worth
roofing company. The page follows a weather narrative — **storm → hail → the
roof holds → calm sun** — with a custom HTML5 Canvas weather engine, GSAP +
ScrollTrigger choreography, Lenis smooth scroll, and SplitType headline reveals.

## Tech stack

- **Next.js 14** (App Router) + **TypeScript** + **Tailwind CSS**
- **GSAP + ScrollTrigger** — scrub, pin, timelines
- **Lenis** — smooth inertial scroll, synced to the GSAP ticker
- **SplitType** — character/line headline reveals
- **Custom Canvas weather system** — procedural rain, hail (with roof
  deflection), drifting clouds, sun flood. No external 3D models or paid assets.
- **zod** — shared form validation (client + API)
- Optional **Resend** email path for quote leads (works without any keys)

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

Production build:

```bash
npm run build
npm run start
```

## Where to edit business info

**Everything lives in one file:** [`src/config/site.ts`](src/config/site.ts).
Company name, tagline, phone, email, address, license, credentials, services,
process steps, stats, testimonials, service-area cities, socials, and nav are
all defined there. Change a value once and it updates across the entire site,
the SEO metadata, and the JSON-LD structured data.

## Enabling real email (optional)

Quote submissions always validate, log server-side, and return success — the
site works with **no keys at all**. To also deliver leads by email via
[Resend](https://resend.com):

1. Copy `.env.example` to `.env.local`.
2. Set `RESEND_API_KEY` (and optionally `LEAD_NOTIFICATION_EMAIL` and
   `RESEND_FROM_EMAIL`, which must use a domain verified in Resend).
3. Restart the dev server.

If `RESEND_API_KEY` is unset, the email step is skipped silently.

## Swapping placeholder imagery for real photos

The design uses tasteful CSS/gradient placeholders so it builds with zero
sourced assets. To use real photography:

- **Before/After slider** — [`src/sections/BeforeAfter.tsx`](src/sections/BeforeAfter.tsx):
  replace the two gradient `<div>` layers (before = damaged roof, after = new
  roof) with `next/image` `<Image>` elements, keeping the absolute-fill +
  `clip-path` structure.
- **Service cards** — [`src/sections/Services.tsx`](src/sections/Services.tsx):
  swap the `cardArt` gradients for background images.
- **Open Graph image** — add `src/app/opengraph-image.png` (1200×630) to
  override the default social preview.

## Accessibility & motion

- Full `prefers-reduced-motion` path: the storm scrub, smooth scroll, and
  marquee all fall back to calm, static states.
- Semantic landmarks, keyboard navigation, focus-visible rings, skip link,
  labeled form fields with `aria-describedby` errors, and AA color contrast.
- The custom cursor is desktop-only (fine pointer) and never blocks clicks.

## Project structure

```
src/
  app/            # routes, layout, API, SEO (sitemap/robots/icon)
  components/     # reusable UI + the WeatherCanvas engine
  config/site.ts  # ← all business info
  hooks/          # reduced-motion, isomorphic layout effect
  lib/            # utils + shared zod schema
  sections/       # page sections (Hero, StormScroll, Services, …)
```

## License

Demo project with fictional business details. Replace `src/config/site.ts`
before any real use.
