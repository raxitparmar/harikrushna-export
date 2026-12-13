import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Anchor,
  FileCheck2,
  Timer,
  MapPin,
  Ship,
  Plane,
  Globe2,
  Sun,
  Sunrise,
  Landmark,
  Building2,
  Leaf,
  Waves,
  Sprout,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import company from "@/data/company.json";
import countries from "@/data/countries.json";
import type { Country, Stat } from "@/lib/types";
import { pageMetadata } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { Stagger, StaggerItem } from "@/components/common/stagger";
import { PageHero } from "@/components/common/page-hero";
import { BreadcrumbJsonLd } from "@/components/common/structured-data";
import { StatsBand } from "@/components/sections/stats-band";
import { WorldMap } from "@/components/sections/world-map";
import { CtaBand } from "@/components/sections/cta-band";
import { CardIndex, FeatureCard } from "@/components/common/feature-card";
import { TINT_BG } from "@/components/home/primitives";

export const metadata = pageMetadata({
  title: "Global Presence",
  description:
    "Harikrushna Exports supplies premium Indian agricultural produce to importers, distributors and retail chains across global markets — with reliable ocean freight and air cargo from India's leading ports.",
  path: "/global-presence",
});

// Ordered so the highest-volume corridors lead the grid.
const REGION_ORDER = [
  "Middle East",
  "Europe",
  "North America",
  "South America",
  "Africa",
  "Asia-Pacific",
  "South Asia",
] as const;

const REGION_ICON: Record<string, LucideIcon> = {
  "Middle East": Sun,
  Europe: Landmark,
  "North America": Building2,
  "South America": Leaf,
  Africa: Sunrise,
  "Asia-Pacific": Waves,
  "South Asia": Sprout,
};

const SHIPPING = [
  {
    icon: Anchor,
    title: "Two deep-water loading ports",
    description:
      "Consignments sail from Mundra and Nhava Sheva (JNPT) — India's busiest gateways — giving us frequent sailings and direct connections to every major line.",
  },
  {
    icon: FileCheck2,
    title: "Flexible Incoterms",
    description:
      "We trade on FOB, CIF and CFR terms to suit your logistics setup, with complete export documentation prepared and cross-checked for every shipment.",
  },
  {
    icon: Timer,
    title: "Reliable transit times",
    description:
      "Established freight partnerships and disciplined booking keep sailings on schedule — from 5–7 days to the Gulf to 25–30 days for the Americas.",
  },
];

// Indicative transit windows by corridor (relative bar length via pct).
const CORRIDORS = [
  { region: "Fresh produce (air cargo)", days: "1–3 days", mode: Plane, pct: 12 },
  { region: "Gulf & Middle East", days: "5–7 days", mode: Ship, pct: 26 },
  { region: "Southeast Asia", days: "8–12 days", mode: Ship, pct: 44 },
  { region: "East Africa", days: "12–18 days", mode: Ship, pct: 62 },
  { region: "Europe & UK", days: "18–22 days", mode: Ship, pct: 80 },
  { region: "The Americas", days: "25–30 days", mode: Ship, pct: 100 },
];

export default function GlobalPresencePage() {
  const data = countries as Country[];

  const grouped = REGION_ORDER.map((region) => ({
    region,
    items: data
      .filter((c) => c.region === region)
      .sort((a, b) => a.name.localeCompare(b.name)),
  })).filter((g) => g.items.length > 0);

  const hubCount = data.filter((c) => c.hub).length;

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Global Presence", url: "/global-presence" },
        ]}
      />

      <PageHero
        eyebrow="Global Presence"
        title={
          <>
            From Indian Farmlands to{" "}
            <span className="text-gradient">Global Doorsteps.</span>
          </>
        }
        description="Nurtured in the rich soil of Gujarat and trusted across the seas. We deliver premium, sustainably sourced agricultural produce directly to international distributors, processors, and retail chains—ensuring uncompromised quality with every single shipment."
        crumbs={[{ label: "Global Presence" }]}
        image="/images/hero-bg.jpeg"
        imageAlt="Planet Earth seen from orbit"
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="emerald" size="lg">
            <Link href="/contact">
              Request an export quote
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild variant="glass" size="lg">
            <Link href="/products">Browse our catalogue</Link>
          </Button>
        </div>
      </PageHero>

      {/* World map — trade lanes */}
      <section className="section-padding">
        <div className="container-wide">
          <SectionHeading
            eyebrow="Live Trade Lanes"
            title="One origin, a world of destinations"
            description="Each arc traces a shipping corridor from our Indian loading ports to the international markets we serve — dependable delivery, wherever your business is based."
            className="mb-14"
          />

          <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr] lg:gap-8">
            {/* Map */}
            <Reveal variant="scale">
              {/* the side panel sets the row height: the map centres in the space, legend pinned to the bottom */}
              <div className="relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-border bg-white p-4 shadow-card sm:p-6">
                <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[42rem] -translate-x-1/2 rounded-full bg-radial-fade opacity-70 blur-2xl" />
                <div className="relative flex flex-1 items-center">
                  <WorldMap className="mx-auto w-full max-w-3xl" />
                </div>
                <div className="relative mt-4 flex flex-col items-center gap-3 border-t border-border/70 pt-4 sm:flex-row sm:justify-between">
                  <p className="text-center text-xs text-muted-foreground sm:text-left">
                    Hover any marker to reveal the destination — illustrative
                    routing, not to scale.
                  </p>
                  <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
                    <li className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="size-2.5 rounded-full bg-emerald ring-2 ring-emerald/25" />
                      Origin — India
                    </li>
                    <li className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="size-2.5 rounded-full bg-ocean ring-2 ring-ocean/25" />
                      Logistics hub
                    </li>
                    <li className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="size-2.5 rounded-full bg-navy-500" />
                      Destination
                    </li>
                  </ul>
                </div>
              </div>
            </Reveal>

            {/* Trade-lane panel */}
            <Reveal variant="right" delay={0.1}>
              <div className="flex h-full flex-col gap-5">
                {/* Quick network stats */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { icon: Globe2, value: data.length, label: "Markets" },
                    { icon: Building2, value: hubCount, label: "Hubs" },
                    { icon: Anchor, value: 2, label: "Ports" },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="rounded-2xl border border-border bg-card p-4 text-center shadow-soft"
                    >
                      <s.icon className="mx-auto size-5 text-ocean" />
                      <div className="mt-2 font-display text-2xl font-semibold text-foreground">
                        {s.value}
                      </div>
                      <div className="text-xs text-muted-foreground">{s.label}</div>
                    </div>
                  ))}
                </div>

                {/* Estimated transit times */}
                <div className="flex-1 rounded-3xl border border-border bg-card p-6 shadow-soft">
                  <div className="flex items-center gap-2">
                    <Timer className="size-5 text-ocean" />
                    <h3 className="font-display text-base font-semibold text-foreground">
                      Estimated transit times
                    </h3>
                  </div>
                  <ul className="mt-5 space-y-4">
                    {CORRIDORS.map((c) => (
                      <li key={c.region}>
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="flex items-center gap-2 font-medium text-foreground">
                            <c.mode className="size-4 shrink-0 text-ocean" />
                            {c.region}
                          </span>
                          <span className="shrink-0 text-xs font-medium text-muted-foreground">
                            {c.days}
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-ocean to-emerald"
                            style={{ width: `${c.pct}%` }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Loading ports callout */}
                <div className="relative overflow-hidden rounded-2xl bg-navy-900 p-5 text-white">
                  <div className="pointer-events-none absolute -right-6 -top-6 size-24 rounded-full bg-white/5" />
                  <div className="relative flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-emerald-300">
                      <Ship className="size-5" />
                    </span>
                    <div>
                      <div className="text-sm font-semibold">
                        Shipping from Mundra &amp; Nhava Sheva
                      </div>
                      <div className="mt-0.5 text-xs text-white/60">
                        Plus air cargo for fresh, perishable produce.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <StatsBand stats={company.stats as Stat[]} tone="dark" />

      {/* Regions we serve */}
      <section className={`section-padding ${TINT_BG}`}>
        <div className="container-wide">
          <SectionHeading
            eyebrow="Regions We Serve"
            title="Bringing India’s Finest Harvest to the World."
            description="From the fertile fields of Gujarat to conscious buyers across major continents, we build direct, transparent supply lines. Every market we touch is a partnership built on absolute purity, uncompromised quality, and mutual trust."
            className="mb-14"
          />

          {/* masonry columns: cards keep their natural height, so short lists leave no holes */}
          <Stagger className="gap-6 sm:columns-2 lg:columns-3 [&>*]:mb-6 [&>*]:break-inside-avoid">
            {grouped.map(({ region, items }) => {
              const RegionIcon = REGION_ICON[region] ?? MapPin;
              return (
                <StaggerItem key={region}>
                  <div className="group flex flex-col rounded-[1.5rem] border border-border bg-white p-6 transition-shadow duration-300 hover:shadow-card sm:p-7">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-navy-950 text-white transition-colors duration-500 group-hover:bg-emerald-500">
                          <RegionIcon className="size-5" strokeWidth={1.75} />
                        </span>
                        <h3 className="font-display text-lg font-semibold text-foreground">
                          {region}
                        </h3>
                      </div>
                      <Badge variant="muted">{items.length}</Badge>
                    </div>

                    <ul className="mt-6 grid gap-2.5">
                      {items.map((c) => (
                        <li
                          key={c.code}
                          className="flex items-center justify-between gap-3 text-sm"
                        >
                          <span className="flex items-center gap-2.5 text-foreground">
                            {/* PNG flags (scripts/gen-flags.mjs) — emoji flags render as letters on Windows */}
                            <Image
                              src={`/images/flags/${c.code.toLowerCase()}.png`}
                              alt=""
                              width={20}
                              height={15}
                              unoptimized
                              className="h-[15px] w-5 shrink-0 rounded-[3px] object-cover ring-1 ring-black/10"
                            />
                            {c.name}
                          </span>
                          {c.hub && (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-ocean">
                              <span className="size-1.5 rounded-full bg-ocean" />
                              Hub
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </StaggerItem>
              );
            })}
          </Stagger>

          <Reveal variant="up" delay={0.05}>
            <p className="mt-4 text-sm text-muted-foreground">
              Don&apos;t see your market listed?{" "}
              <Link
                href="/contact"
                className="font-medium text-ocean underline-offset-4 hover:underline"
              >
                Talk to our trade desk
              </Link>{" "}
              — we open new corridors every quarter.
            </p>
          </Reveal>
        </div>
      </section>

      {/* How we ship */}
      <section className="section-padding">
        <div className="container-wide">
          <SectionHeading
            eyebrow="How We Ship"
            title="Logistics engineered for predictability"
            description="The groundwork that turns a purchase order into a container on the water — handled end to end so your delivery windows stay dependable."
            className="mb-14"
          />

          <Stagger className="grid gap-6 md:grid-cols-3">
            {SHIPPING.map((item, i) => (
              <StaggerItem key={item.title} className="h-full">
                <FeatureCard
                  icon={<item.icon strokeWidth={1.75} aria-hidden />}
                  title={item.title}
                  description={item.description}
                  corner={<CardIndex n={i + 1} />}
                />
              </StaggerItem>
            ))}
          </Stagger>

          <Reveal variant="up" delay={0.05}>
            <div className={`mt-6 flex flex-col items-center justify-between gap-5 rounded-[1.5rem] p-8 sm:flex-row sm:text-left ${TINT_BG}`}>
              <div className="flex items-center gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-navy-950 text-white">
                  <Ship className="size-6" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    Understand our full export workflow
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    From inquiry and sampling to documentation and delivery —
                    every step, made transparent.
                  </p>
                </div>
              </div>
              <Button asChild variant="ocean" className="shrink-0">
                <Link href="/export-process">
                  See the export process
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
