# Harikrushna Exports — Website

A premium, internationally-competitive marketing website for **Harikrushna Exports** — a real Gujarat-based agricultural export company (founder Sandip Parmar, Halvad). A modern redesign of the company's online presence, populated with its real business information, products, images and certifications. Built to feel like it was designed by a top digital agency — minimal, spacious, elegant, and fast.

> Delivering premium agricultural products across the globe.

## ✨ Highlights

- **Animated world map hero** — a real, projection-accurate world silhouette with animated shipping routes, moving cargo dots and pulsing country markers, rendered as a static Server-Component SVG (zero client JS).
- **11 fully-designed pages** — Home, About, Products, Why Choose Us, Global Presence, Quality Assurance, Export Process, Certificates, Gallery, FAQ, Contact.
- **Premium interactions** — sticky glass navbar with mega menu, product quick-view dialogs, category filtering, masonry gallery with lightbox, certificate viewer, scroll-linked timeline, animated counters, marquees and tasteful reveal animations.
- **Dark mode**, scroll progress bar, back-to-top, floating WhatsApp button, loading splash and skeleton loaders.
- **SEO-first** — Metadata API, dynamic Open Graph image, `sitemap.xml`, `robots.txt`, JSON-LD structured data, canonical URLs and a web manifest.
- **Fully static & content-driven** — all copy lives in editable JSON files, no database, no backend.

## 🧱 Tech Stack

- [Next.js 15](https://nextjs.org) (App Router, Server Components)
- TypeScript
- Tailwind CSS + [shadcn/ui](https://ui.shadcn.com) primitives
- [Framer Motion](https://www.framer.com/motion/) for animation
- [Lucide](https://lucide.dev) icons
- [Web3Forms](https://web3forms.com) for the contact form (no backend)

## 🚀 Getting Started

```bash
npm install
npm run dev      # http://localhost:3000
```

Build & preview production:

```bash
npm run build
npm run start
```

## ⚙️ Configuration

Copy `.env.example` to `.env.local` and set:

```bash
# Free access key from https://web3forms.com
NEXT_PUBLIC_WEB3FORMS_KEY=your-access-key

# Canonical site URL (used for SEO / sitemap / OG)
NEXT_PUBLIC_SITE_URL=https://www.harikrushnaexports.com
```

Without a Web3Forms key the contact & newsletter forms run in a safe **demo mode** (they simulate a successful submission so the UI can be reviewed).

## 📝 Editing Content

All content is JSON — no code changes required:

| File | Controls |
| --- | --- |
| `data/company.json` | Company info, contact, hours, stats, values, milestones, team, clients |
| `data/products.json` | Product catalogue (name, specs, packaging, MOQ, images) |
| `data/faqs.json` | FAQ questions & answers |
| `data/certificates.json` | Certifications shown on the Certificates page |
| `data/testimonials.json` | Client testimonials |
| `data/countries.json` | Countries + map coordinates for the world map |
| `data/gallery.json` | Gallery images |
| `data/news.json` | Newsroom / insights cards |
| `data/process.json` | Export process timeline steps |
| `data/quality.json` | Quality pillars, lab checks, commitments |

Navigation and the footer are configured in `lib/site.ts`.

## 🗂 Project Structure

```
app/                 # App Router pages, layout, SEO routes (sitemap/robots/manifest/og)
components/
  ui/                # shadcn/ui primitives (button, card, dialog, accordion, …)
  common/            # Reveal, SectionHeading, Icon, ProductCard, widgets, logo
  layout/            # Navbar (+ mega menu) and Footer
  sections/          # Page sections (Hero, WorldMap, ProcessTimeline, forms, …)
data/                # All editable content (JSON)
lib/                 # utils, motion variants, types, image registry, world-map geo, seo
scripts/             # Build-time generators (world map paths, content) — not shipped
public/              # favicon, static assets
```

## 🌍 The World Map

`lib/world-geo.ts` is generated from the canonical [world-atlas](https://github.com/topojson/world-atlas) TopoJSON, projected with `d3-geo` (equirectangular) into static SVG paths that align 1:1 with the country coordinates in `data/countries.json`. Regenerate with:

```bash
node scripts/gen-worldmap.mjs
```

## 🚢 Deployment

Deploy to [Vercel](https://vercel.com) (recommended) or any Node host. Remember to set the two environment variables in your host's dashboard.

---

© 2026 Harikrushna Exports · Halvad, Gujarat, India. Content sourced from the company's live website; product enrichment copy is AI-assisted and should be reviewed before publishing.
