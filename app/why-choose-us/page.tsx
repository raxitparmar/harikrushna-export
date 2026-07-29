import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeDollarSign,
  CheckCircle2,
  FlaskConical,
  Headset,
  Route,
  Ship,
  Tags,
  XCircle,
} from "lucide-react";

import company from "@/data/company.json";
import authorities from "@/data/authorities.json";
import type { Authority, Service, Stat, ValueProp } from "@/lib/types";
import { IMG, img } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/reveal";
import { Stagger, StaggerItem } from "@/components/common/stagger";
import { SectionHeading } from "@/components/common/section-heading";
import { PageHero } from "@/components/common/page-hero";
import { BreadcrumbJsonLd } from "@/components/common/structured-data";
import { ValueProps } from "@/components/sections/value-props";
import { StatsBand } from "@/components/sections/stats-band";
import { Services } from "@/components/sections/services";
import { LogoMarquee } from "@/components/sections/logo-marquee";
import { CtaBand } from "@/components/sections/cta-band";

export const metadata = pageMetadata({
  title: "Why Choose Us",
  description:
    "Why importers, distributors and retail chains in 40+ countries choose Harikrushna Exports — traceable quality, transparent pricing, flexible terms and a single team accountable for every container.",
  path: "/why-choose-us",
});

const advantages = [
  "Direct farm sourcing with documented, field-to-container traceability",
  "Every lot independently lab-tested against your exact specification",
  "A dedicated export desk — one named contact from inquiry to delivery",
  "All-inclusive, transparent pricing with no charges hidden in the fine print",
  "On-time sailings backed by long-standing freight partnerships",
  "Flexible MOQs, packaging formats and private-label programmes",
];

const usualWay = [
  "Opaque supply chains you can neither verify nor trace",
  "Quality that drifts from one batch to the next",
  "Orders handed between agents and anonymous middlemen",
  "Surcharges and demurrage that surface only after the deal",
  "Missed sailings and delivery dates that keep shifting",
  "Rigid, take-it-or-leave-it terms and slow responses",
];

const differentiators = [
  {
    icon: Route,
    title: "Farm-to-port traceability",
    description:
      "Trace every consignment back to the field it came from, with documentation captured at each handover along the way.",
  },
  {
    icon: FlaskConical,
    title: "100% lab-tested",
    description:
      "Independent testing for moisture, purity, pesticide residue and microbial safety before any lot is cleared to ship.",
  },
  {
    icon: Ship,
    title: "Flexible Incoterms",
    description:
      "FOB, CIF, CFR or DDP — we structure each shipment around exactly how your business prefers to buy and receive.",
  },
  {
    icon: Tags,
    title: "Private labelling",
    description:
      "Your brand on our produce: custom packaging, artwork and retail-ready formats designed to your specification.",
  },
  {
    icon: Headset,
    title: "Dedicated export desk",
    description:
      "One accountable point of contact who owns your order end to end — no queues, no being passed around.",
  },
  {
    icon: BadgeDollarSign,
    title: "Transparent pricing",
    description:
      "All-inclusive quotes with every cost itemised up front. What we quote is precisely what you pay.",
  },
];

export default function WhyChooseUsPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Why Choose Us", url: "/why-choose-us" },
        ]}
      />

      <PageHero
        eyebrow="Why Harikrushna"
        title="The partner buyers trust, shipment after shipment"
        description="Sourcing across borders is hard enough. We remove the guesswork — with traceable quality, transparent pricing and a single team accountable for every container that reaches your port."
        crumbs={[{ label: "Why Choose Us" }]}
        bgImage="/images/why-choose-us-5.jpg"
        bgAlt="A business handshake sealing a trusted export partnership"
        bgImageClassName="grayscale mask-fade-l"
      >
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="ocean" size="lg">
              <Link href="/contact?type=quote">
                Get a Quote
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/products">Explore Products</Link>
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Certified by
            </span>
            {company.certifications.map((cert) => (
              <Badge key={cert} variant="muted">
                {cert}
              </Badge>
            ))}
          </div>
        </div>
      </PageHero>

      {/* 1. Core values */}
      <section className="section-padding">
        <div className="container-wide">
          <SectionHeading
            eyebrow="Our Principles"
            title="Four commitments behind every shipment"
            description="These aren't slogans on a wall — they're the standards we hold ourselves to on each and every order that leaves our facility."
            className="mb-14"
          />
          <ValueProps values={company.values as ValueProp[]} />
        </div>
      </section>

      {/* 2. The Harikrushna difference */}
      <section className="section-padding bg-secondary/30">
        <div className="container-wide">
          <SectionHeading
            eyebrow="The Harikrushna Difference"
            title="Two ways to source. One clear choice."
            description="The gap between a supplier and a partner shows up in the details. Here's how sourcing with Harikrushna compares to the way it's usually done."
            className="mb-12"
          />

          <Reveal variant="scale">
            <div className="relative mb-12 aspect-[16/6] overflow-hidden rounded-3xl shadow-card">
              <Image
                src={img(IMG.containersPort, 1600)}
                alt="Loaded export containers stacked at port, ready for global shipment"
                fill
                sizes="(max-width: 1280px) 100vw, 1200px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-navy-950/80 via-navy-950/40 to-transparent" />
              <div className="absolute inset-y-0 left-0 flex max-w-md flex-col justify-center gap-2 p-8 sm:p-12">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-ocean-200">
                  One partner, end to end
                </span>
                <p className="font-display text-2xl font-semibold leading-tight text-white sm:text-3xl">
                  From our own fields to your receiving port.
                </p>
              </div>
            </div>
          </Reveal>

          <div className="grid gap-6 lg:grid-cols-2">
            <Reveal variant="left">
              <div className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-emerald/30 bg-card p-8 shadow-card">
                <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-emerald/10 blur-2xl" />
                <div className="relative flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald">
                      The premium way
                    </div>
                    <h3 className="mt-1 font-display text-2xl font-semibold tracking-tight">
                      With Harikrushna
                    </h3>
                  </div>
                  <Badge variant="emerald">Recommended</Badge>
                </div>
                <ul className="relative mt-7 flex flex-col gap-4">
                  {advantages.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald" />
                      <span className="text-[15px] leading-relaxed text-foreground/90">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="relative mt-8 border-t border-border/70 pt-6">
                  <Button asChild variant="emerald">
                    <Link href="/contact?type=quote">
                      Start your first order
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </Reveal>

            <Reveal variant="right">
              <div className="flex h-full flex-col rounded-3xl border border-border bg-secondary/40 p-8">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    The usual trade-off
                  </div>
                  <h3 className="mt-1 font-display text-2xl font-semibold tracking-tight text-muted-foreground">
                    The usual way
                  </h3>
                </div>
                <ul className="mt-7 flex flex-col gap-4">
                  {usualWay.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <XCircle className="mt-0.5 size-5 shrink-0 text-muted-foreground/40" />
                      <span className="text-[15px] leading-relaxed text-muted-foreground">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-8 border-t border-border/60 pt-6">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Sourcing shouldn't feel like a gamble. Everything on the left
                    is simply how we work — by default, on every shipment.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. Concrete differentiators */}
      <section className="section-padding">
        <div className="container-wide">
          <SectionHeading
            eyebrow="Built-In Advantages"
            title="Concrete reasons buyers choose us"
            description="Practical, tangible differentiators that make your sourcing simpler, safer and more predictable — order after order."
            className="mb-14"
          />
          <Stagger
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            amount={0.08}
          >
            {differentiators.map((item) => (
              <StaggerItem key={item.title} className="h-full">
                <div className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-soft transition-all duration-500 hover:-translate-y-1 hover:border-ocean/30 hover:shadow-card">
                  <span className="grid size-12 place-items-center rounded-xl bg-ocean/10 text-ocean transition-transform duration-500 group-hover:scale-105">
                    <item.icon className="size-6" />
                  </span>
                  <h3 className="mt-5 font-display text-lg font-semibold tracking-tight">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* 4. Proof in numbers */}
      <StatsBand stats={company.stats as Stat[]} tone="dark" />

      {/* 5. Services */}
      <Services services={company.services as Service[]} />

      {/* 6. Registered & recognised by */}
      <LogoMarquee
        logos={authorities as Authority[]}
        label="Registered & recognised by India's leading export & trade authorities"
      />

      {/* 7. Conversion */}
      <CtaBand />
    </>
  );
}
