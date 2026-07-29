export const meta = {
  name: "harikrushna-pages",
  description: "Build the 10 remaining Next.js page files against the frozen design contract",
  phases: [{ title: "Build pages" }],
};

const CONTRACT = `
You are a Principal Frontend Engineer building ONE page for "Harikrushna Exports", a premium agricultural export company website (Next.js 15 App Router, TypeScript, Tailwind, shadcn/ui, Framer Motion). The design language is Apple/Stripe/Vercel-grade: minimal, spacious, elegant, lots of whitespace, restrained color (navy / ocean-blue / emerald accents on white), excellent typography.

FIRST: Read these files to absorb the exact style and available props — this is REQUIRED before you write:
- app/page.tsx  (canonical composition + style reference)
- components/common/page-hero.tsx
- components/common/section-heading.tsx
- lib/images.ts  (available IMG keys)
- lib/types.ts   (data shapes)
- Read the specific data JSON file(s) your page uses so you use real field names.

STRICT RULES:
- Write ONLY the single file you are assigned: app/<route>/page.tsx. Do NOT create, edit, or delete any other file. Do NOT run builds, installs, or git.
- Server Component ONLY. Do NOT put "use client" in the page. All interactivity lives inside the pre-built client components listed below.
- Start the file with SEO metadata:  export const metadata = pageMetadata({ title, description, path });   (import { pageMetadata } from "@/lib/seo")
- The page must return a fragment beginning with <PageHero .../> and ending with <CtaBand /> (unless the brief says otherwise).
- Use next/image (import Image from "next/image") for every image, with fill + a sizes prop + descriptive alt. Build remote image URLs with img(IMG.key, width) from "@/lib/images". NEVER invent raw image URLs.
- Only link (next/link) to these real routes: / /about /products /why-choose-us /global-presence /quality-assurance /export-process /certificates /gallery /faq /contact  — or mailto:/tel:/wa.me links from company.json. No dead links.
- Wrap content sections as: <section className="section-padding"><div className="container-wide">…</div></section>. Alternate some sections with className="section-padding bg-secondary/30" for rhythm.
- Animate blocks with <Reveal variant="up|left|right|scale|in" delay={0.05}> and <Stagger>/<StaggerItem>. Tasteful, not excessive.
- Use design tokens & utilities already in the app: rounded-2xl/3xl, border-border, bg-card, shadow-soft/card, text-muted-foreground, text-foreground, text-gradient, eyebrow. Brand colors: navy / ocean / emerald (e.g. text-ocean, bg-navy-900, bg-emerald/10, text-emerald). Icons via lucide-react OR the <Icon name="..."/> component for icon names stored in data.

IMPORTABLE COMPONENTS (import from these EXACT paths — do not import anything else):
UI: "@/components/ui/button" -> Button (variant: default|ocean|emerald|outline|secondary|ghost|link; size: default|sm|lg|icon; use <Button asChild><Link/></Button> for links)
"@/components/ui/card" -> Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter
"@/components/ui/badge" -> Badge (variant: default|ocean|emerald|outline|muted)
"@/components/ui/separator" -> Separator
"@/components/ui/accordion" -> Accordion, AccordionItem, AccordionTrigger, AccordionContent (client-safe)
Common: "@/components/common/reveal" -> Reveal ; "@/components/common/stagger" -> Stagger, StaggerItem
"@/components/common/section-heading" -> SectionHeading (props: eyebrow?, title, description?, align?: "center"|"left", className?)
"@/components/common/page-hero" -> PageHero (props: eyebrow?, title, description?, crumbs: {label,href?}[], children?, align?: "left"|"center")
"@/components/common/counter" -> Counter (props: value:number, suffix?, prefix?)
"@/components/common/icon" -> Icon (props: name:string, className?)
"@/components/common/product-card" -> ProductCard (props: product)
"@/components/common/structured-data" -> BreadcrumbJsonLd (props: items:{name,url}[])
Sections: "@/components/sections/stats-band" -> StatsBand (props: stats, tone?: "dark"|"light")
"@/components/sections/testimonials" -> Testimonials (props: testimonials, heading?: boolean)
"@/components/sections/cta-band" -> CtaBand (props all optional: title, description, primaryLabel, primaryHref, secondaryLabel, secondaryHref)
"@/components/sections/newsletter" -> Newsletter ()
"@/components/sections/logo-marquee" -> LogoMarquee (props: logos:string[], label?)
"@/components/sections/process-timeline" -> ProcessTimeline (props: steps)
"@/components/sections/value-props" -> ValueProps (props: values:ValueProp[], columns?: 3|4)
"@/components/sections/featured-products" -> FeaturedProducts (props: products)
"@/components/sections/latest-news" -> LatestNews (props: news)
"@/components/sections/world-map" -> WorldMap (props: className?, interactive?: boolean)
"@/components/sections/product-explorer" -> ProductExplorer (props: products)  [client: category filter + quick-view grid]
"@/components/sections/contact-form" -> ContactForm (props: defaultProduct?, defaultType?)  [client: Web3Forms]
"@/components/sections/gallery-grid" -> GalleryGrid (props: images)  [client: masonry + lightbox]
"@/components/sections/certificates-gallery" -> CertificatesGallery (props: certificates)  [client: cards + certificate dialog]
"@/components/sections/faq-section" -> FaqSection (props: faqs)  [client: filter + accordion]

DATA (import default from these): "@/data/company.json", "@/data/products.json", "@/data/faqs.json", "@/data/certificates.json", "@/data/testimonials.json", "@/data/countries.json", "@/data/gallery.json", "@/data/news.json", "@/data/process.json", "@/data/quality.json". When passing arrays to typed component props, cast e.g. products as Product[] (import types from "@/lib/types").

company.json shape (key fields): name, legalName, tagline, established, about {intro, mission, vision, story:string[]}, contact {email, salesEmail, phone, whatsapp, address, city, country, mapUrl, mapEmbed, hours:{day,time}[]}, social {linkedin,twitter,facebook,instagram}, stats:Stat[], values:ValueProp[], milestones:{year,title,description}[], team:{name,role,image,bio}[], certifications:string[], clients:string[].

QUALITY BAR: This must look like an award-winning agency built it. Rich but clean. Strong hierarchy. Real, specific copy (no lorem, no "Lorem ipsum", no emojis in body copy). Generous spacing. Every section earns its place.
`.trim();

const IMG_KEYS =
  "basmatiRice, rice, wheat, corn, millet, turmeric, redChili, cumin, coriander, spicesMarket, garlic, chickpeas, redLentils, greenMung, mango, pomegranate, banana, grapes, onion, mixedFruit, groundnut, sesame, cotton, sugar, tea, coffee, processedFood, containerShip, containersPort, cargoLogistics, warehouse, farmerField, agricultureField, goldenField, greenField";

const PAGES = [
  {
    route: "about",
    label: "About Us",
    brief: `File: app/about/page.tsx. crumbs=[{label:"About Us"}].
Sections after PageHero (eyebrow "Our Story", strong title, description from company.about.intro):
1) Story: two-column — left an image (img(IMG.warehouse or IMG.agricultureField,1000) in rounded-3xl with a floating "Established {established}" badge), right company.about.story paragraphs (map over the string array) with a lead-in from SectionHeading.
2) Mission & Vision: two elegant cards (icons Target / Eye) using company.about.mission and .vision.
3) Milestones: a timeline of company.milestones (year badge + title + description) — build inline, vertical on mobile / horizontal stepped or alternating on desktop, animated with Stagger.
4) Values: SectionHeading + <ValueProps values={company.values as ValueProp[]} />.
5) Leadership: grid (sm:2 lg:4) of company.team cards — Image (fill, aspect-[4/5]), name, role (text-ocean), bio.
6) <StatsBand stats={company.stats as Stat[]} tone="dark" />.
7) <CtaBand />.`,
  },
  {
    route: "products",
    label: "Products",
    brief: `File: app/products/page.tsx. crumbs=[{label:"Products"}].
After PageHero (eyebrow "Our Catalogue", title like "Premium agricultural products, export-ready", description):
1) A short trust strip / 3-4 mini feature cards (e.g. Direct sourcing, Custom packaging, Lab-tested, On-time shipping) with lucide icons.
2) Main section: <ProductExplorer products={products as Product[]} /> (handles category filter + quick view). Precede with a small SectionHeading align="left".
3) A "Can't find what you need?" band linking to /contact.
4) <CtaBand primaryLabel="Request a Quote" primaryHref="/contact?type=quote" />.`,
  },
  {
    route: "why-choose-us",
    label: "Why Choose Us",
    brief: `File: app/why-choose-us/page.tsx. crumbs=[{label:"Why Choose Us"}].
After PageHero (eyebrow "Why Harikrushna", title, description):
1) SectionHeading + <ValueProps values={company.values as ValueProp[]} />.
2) "The Harikrushna difference": a two-column comparison — left card "With Harikrushna" (checklist of 5-6 advantages with CheckCircle2 in emerald), right muted card "The usual way" (5-6 pain points with a muted X icon). Make Harikrushna side clearly premium.
3) A feature grid (6 cards) of concrete differentiators (e.g. Farm-to-port traceability, 100% lab-tested, Flexible Incoterms, Private labelling, Dedicated export desk, Transparent pricing) with lucide icons — bg-secondary/30 section.
4) <StatsBand stats={company.stats as Stat[]} tone="dark" />.
5) <Testimonials testimonials={testimonials as Testimonial[]} />.
6) <LogoMarquee logos={company.clients} />.
7) <CtaBand />.`,
  },
  {
    route: "global-presence",
    label: "Global Presence",
    brief: `File: app/global-presence/page.tsx. crumbs=[{label:"Global Presence"}]. import countries from "@/data/countries.json" (Country[] with name,code,region,x,y,hub).
After PageHero (eyebrow "Global Presence", title like "Trusted by buyers across 42+ countries", description):
1) A section featuring <WorldMap className="mx-auto max-w-5xl" /> inside a card/framed container, with a caption line and a legend (origin / hub / destination dots).
2) <StatsBand stats={company.stats as Stat[]} tone="dark" />.
3) "Regions we serve": group countries by region (Middle East, Europe, North America, South America, Africa, Asia-Pacific, South Asia). Render a responsive grid of region cards; each lists its countries with a flag emoji. Build the flag inline: const flag=(cc)=>cc.toUpperCase().replace(/./g,c=>String.fromCodePoint(127397+c.charCodeAt(0))). Use Stagger.
4) A short "How we ship" band: 3 cards (Loading ports: Mundra & Nhava Sheva; Flexible Incoterms FOB/CIF/CFR; Reliable transit times) with icons.
5) <CtaBand />.`,
  },
  {
    route: "quality-assurance",
    label: "Quality Assurance",
    brief: `File: app/quality-assurance/page.tsx. crumbs=[{label:"Quality Assurance"}]. import quality from "@/data/quality.json" (pillars:ValueProp[], labChecks:string[], commitments:{value,label}[]) and company from "@/data/company.json".
After PageHero (eyebrow "Quality Assurance", title, description):
1) Four pillars: <ValueProps values={quality.pillars as ValueProp[]} columns={4} /> under a SectionHeading.
2) Commitments band: quality.commitments as 4 stat-style cards (big value + label) on bg-secondary/30 or a navy band.
3) Lab testing: two-column — left image (img(IMG.spicesMarket or IMG.turmeric,900)), right a checklist grid of quality.labChecks (CheckCircle2 emerald).
4) A 3-step "from farm to port" quality flow (Intake inspection / In-process grading / Pre-shipment testing) with icons.
5) Certifications strip: render company.certifications as badges with a line "Audited and accredited" and a Button link to /certificates.
6) <CtaBand />.`,
  },
  {
    route: "export-process",
    label: "Export Process",
    brief: `File: app/export-process/page.tsx. crumbs=[{label:"Export Process"}]. import processSteps from "@/data/process.json" (ProcessStep[]).
After PageHero (eyebrow "How We Work", title like "A transparent, end-to-end export process", description):
1) Centerpiece: <ProcessTimeline steps={processSteps as ProcessStep[]} /> under a SectionHeading, in a section-padding block.
2) "Documentation we handle": grid of 4-6 cards (Commercial Invoice & Packing List, Certificate of Origin, Phytosanitary Certificate, Bill of Lading, Insurance, Lab Analysis Report) with FileText-style icons — bg-secondary/30.
3) "Incoterms we support": 3 cards FOB / CIF / CFR with one-line explanations.
4) A reassurance band: dedicated export desk + one-business-day response, Button to /contact.
5) <CtaBand primaryLabel="Start an Inquiry" primaryHref="/contact?type=quote" />.`,
  },
  {
    route: "certificates",
    label: "Certificates",
    brief: `File: app/certificates/page.tsx. crumbs=[{label:"Certificates"}]. import certificates from "@/data/certificates.json" (Certificate[]).
After PageHero (eyebrow "Accreditations", title like "Certified quality you can verify", description):
1) SectionHeading + <CertificatesGallery certificates={certificates as Certificate[]} /> (click a card to open the certificate).
2) A trust statement band explaining what the certifications mean for buyers (2-3 short value points with icons).
3) company.certifications badges strip.
4) <CtaBand />.`,
  },
  {
    route: "gallery",
    label: "Gallery",
    brief: `File: app/gallery/page.tsx. crumbs=[{label:"Gallery"}]. import gallery from "@/data/gallery.json" (GalleryImage[]).
After PageHero (eyebrow "Gallery", title like "Inside our operation", description about products, facilities, sourcing and logistics):
1) <GalleryGrid images={gallery as GalleryImage[]} /> in a section-padding block (masonry + lightbox).
2) <CtaBand />.
Keep this page focused and clean.`,
  },
  {
    route: "faq",
    label: "FAQ",
    brief: `File: app/faq/page.tsx. crumbs=[{label:"FAQ"}]. import faqs from "@/data/faqs.json" (FaqItem[]).
After PageHero (eyebrow "Help Center", title like "Frequently asked questions", description):
1) <FaqSection faqs={faqs as FaqItem[]} /> in a section-padding block.
2) A "Still have questions?" card band with email/WhatsApp buttons (mailto: company.contact.email, wa.me/{company.contact.whatsapp}) and a Button to /contact.
3) <CtaBand />.`,
  },
  {
    route: "contact",
    label: "Contact",
    brief: `File: app/contact/page.tsx. crumbs=[{label:"Contact"}].
IMPORTANT: This page reads query params. Signature:
  export default async function ContactPage({ searchParams }: { searchParams: Promise<{ type?: string; product?: string }> }) { const sp = await searchParams; ... }
Keep it a Server Component (no "use client") — ContactForm is the client piece.
After PageHero (eyebrow "Contact", title like "Let's talk about your next shipment", description):
1) Two-column layout (lg:grid-cols-[1.1fr_0.9fr] or similar):
   LEFT = <ContactForm defaultType={sp.type} defaultProduct={sp.product} />.
   RIGHT = contact info card(s): email (mailto), sales email, phone (tel), WhatsApp (wa.me link), address (company.contact.address + city + country), and Working Hours (map company.contact.hours -> day/time rows). Use icons (Mail, Phone, MessageCircle, MapPin, Clock).
2) Google Map: full-width responsive iframe using company.contact.mapEmbed as src, in a rounded-2xl overflow-hidden aspect-[16/7] border, with loading="lazy" and a title attr.
3) Optionally a small CtaBand or omit (page already converts). Include <CtaBand /> at the end is fine.`,
  },
];

phase("Build pages");

const results = await parallel(
  PAGES.map((p) => () =>
    agent(
      `${CONTRACT}\n\nAvailable IMG keys for img(IMG.<key>, width): ${IMG_KEYS}\n\n=== YOUR ASSIGNMENT ===\n${p.brief}\n\nWrite the complete, production-ready file now using the Write tool. Then reply with just: DONE <path> — <one-line summary of sections you included>.`,
      { label: `page:${p.route}`, agentType: "general-purpose" },
    ),
  ),
);

return { built: PAGES.map((p, i) => ({ route: p.route, status: results[i] })) };
