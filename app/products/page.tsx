import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sprout, Package, FlaskConical, Ship } from "lucide-react";

import products from "@/data/products.json";
import categories from "@/data/categories.json";
import company from "@/data/company.json";
import type { Category, Product } from "@/lib/types";
import { IMG, img } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/reveal";
import { Stagger, StaggerItem } from "@/components/common/stagger";
import { SectionHeading } from "@/components/common/section-heading";
import { Icon } from "@/components/common/icon";
import { BreadcrumbJsonLd } from "@/components/common/structured-data";
import { PageHero } from "@/components/common/page-hero";
import { ProductExplorer } from "@/components/sections/product-explorer";
import { CtaBand } from "@/components/sections/cta-band";
import { CardIndex, FeatureCard } from "@/components/common/feature-card";
import { TINT_BG } from "@/components/home/primitives";

export const metadata = pageMetadata({
  title: "Products",
  description:
    "Explore our export-ready catalogue of premium Indian grains, spices, pulses, fresh produce and oil seeds — sortex-cleaned, lab-tested and shipped worldwide with full documentation.",
  path: "/products",
});

const trustPoints = [
  {
    icon: Sprout,
    title: "Direct sourcing",
    description:
      "Sourced straight from trusted farmers and manufacturers across India — no unnecessary middlemen, full traceability.",
  },
  {
    icon: Package,
    title: "Custom packaging",
    description:
      "Bulk sacks, jumbo bags, retail packs and private-label cartons — packed and marked to your specification.",
  },
  {
    icon: FlaskConical,
    title: "Verified quality",
    description:
      "Every consignment is cleaned, graded and independently verified for moisture, purity and cleanliness before dispatch.",
  },
  {
    icon: Ship,
    title: "Flexible logistics",
    description:
      "Sea freight, mix containers and air cargo for perishables — with phytosanitary certificate, certificate of origin and packing list.",
  },
];

export default function ProductsPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Products", url: "/products" },
        ]}
      />

      <PageHero
        eyebrow="Our Catalogue"
        title={
          <>
            Premium agricultural products,{" "}
            <span className="text-gradient">export-ready</span>
          </>
        }
        description="Grains, spices, pulses, fresh produce and oil seeds — cleaned, graded and certified for the world's most demanding buyers. Filter by category and request a quote in a few clicks."
        crumbs={[{ label: "Products" }]}
        image={img(IMG.mixedFruit, 2000)}
        imageAlt="A colourful spread of fresh fruit"
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="emerald" size="lg">
            <Link href="/contact?type=quote">
              Request a Quote
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild variant="glass" size="lg">
            <Link href="/quality-assurance">See our quality standards</Link>
          </Button>
        </div>
      </PageHero>

      {/* Trust strip */}
      <section className="section-padding">
        <div className="container-wide">
          <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {trustPoints.map((point, i) => (
              <StaggerItem key={point.title} className="h-full">
                <FeatureCard
                  icon={<point.icon strokeWidth={1.75} aria-hidden />}
                  title={point.title}
                  description={point.description}
                  corner={<CardIndex n={i + 1} />}
                />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Shop by category */}
      <section className="section-padding pt-0">
        <div className="container-wide">
          <SectionHeading
            eyebrow="Categories"
            title="Ten categories, one trusted partner"
            description="From basmati rice and Indian spices to fresh mangoes and temple items — explore the full breadth of our export range."
            className="mb-12"
          />
          <Stagger className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {(categories as Category[]).map((cat) => (
              <StaggerItem key={cat.id} className="h-full">
                <a
                  href="#catalogue"
                  data-category-slug={cat.slug}
                  className="group relative flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-border bg-card shadow-soft transition-all duration-500 hover:-translate-y-1 hover:border-ocean/30 hover:shadow-card"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 768px) 50vw, 20vw"
                      className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-navy-950/20 to-transparent" />
                    <span className="absolute left-3 top-3 grid size-9 place-items-center rounded-lg bg-white/90 text-navy-900 backdrop-blur">
                      <Icon name={cat.icon} className="size-5" />
                    </span>
                    <span className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                      <span className="font-display text-sm font-semibold leading-tight">
                        {cat.name}
                      </span>
                      <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-semibold backdrop-blur">
                        {cat.count}
                      </span>
                    </span>
                  </div>
                </a>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Product explorer */}
      <section id="catalogue" className={`section-padding ${TINT_BG}`}>
        <div className="container-wide">
          <SectionHeading
            eyebrow="Browse the Range"
            title="Find your commodity, grade and packing"
            description="Filter the full catalogue by category, review specifications and shortlist exactly what fits your market."
            className="mb-12"
          />
          <ProductExplorer products={products as Product[]} />
        </div>
      </section>

      {/* Can't find what you need? */}
      <section className="section-padding">
        <div className="container-wide">
          <Reveal variant="scale">
            <div className="relative overflow-hidden rounded-[2rem] border border-border bg-white shadow-card">
              <div className="grid items-center gap-8 lg:grid-cols-2">
                <div className="relative order-1 h-64 w-full overflow-hidden lg:order-2 lg:h-full lg:min-h-[22rem]">
                  <Image
                    src="/images/gallery/gallery-2.webp"
                    alt="A mixed consignment loaded into a container to the buyer's specification"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/50 to-transparent lg:bg-gradient-to-r lg:from-white lg:via-white/20 lg:to-transparent" />
                </div>

                <div className="order-2 p-8 sm:p-12 lg:order-1">
                  <span className="eyebrow">
                    <span className="inline-block h-px w-6 bg-ocean-500/70" />
                    Bespoke Sourcing
                  </span>
                  <h2 className="mt-5 font-display text-[2rem]/[1.12] font-semibold tracking-[-0.03em] text-navy-950 sm:text-[2.5rem]/[1.1]">
                    Can&apos;t find what you need?
                  </h2>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                    Our catalogue is only the beginning. If you&apos;re after a
                    specific variety, grade, calibre or packing format, our
                    export desk will source it to your specification and revert
                    with pricing and samples within one business day.
                  </p>
                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Button asChild variant="default" size="lg">
                      <Link href="/contact">
                        Talk to our export desk
                        <ArrowRight className="size-4" />
                      </Link>
                    </Button>
                    <Button asChild variant="ghost" size="lg">
                      <a href={`mailto:${company.contact.salesEmail}`}>
                        {company.contact.salesEmail}
                      </a>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand primaryLabel="Request a Quote" primaryHref="/contact?type=quote" />
    </>
  );
}
