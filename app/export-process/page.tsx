import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  FileText,
  FlaskConical,
  Headset,
  Leaf,
  ShieldCheck,
  Ship,
  Stamp,
  Truck,
} from "lucide-react";

import processSteps from "@/data/process.json";
import type { ProcessStep } from "@/lib/types";
import { IMG, img } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/common/reveal";
import { Stagger, StaggerItem } from "@/components/common/stagger";
import { SectionHeading } from "@/components/common/section-heading";
import { PageHero } from "@/components/common/page-hero";
import { BreadcrumbJsonLd } from "@/components/common/structured-data";
import { ProcessTimeline } from "@/components/sections/process-timeline";
import { CtaBand } from "@/components/sections/cta-band";

export const metadata = pageMetadata({
  title: "Export Process",
  description:
    "See exactly how Harikrushna Exports moves your order from first inquiry to delivered container — a transparent, eight-step process with full documentation, Incoterms support and a dedicated export desk.",
  path: "/export-process",
});

const documents = [
  {
    icon: FileText,
    title: "Commercial Invoice & Packing List",
    description:
      "The commercial backbone of every shipment — itemised value, HS codes, gross and net weights, and carton-level packing detail for frictionless customs clearance.",
  },
  {
    icon: Stamp,
    title: "Certificate of Origin",
    description:
      "Chamber-attested proof that your goods originate in India, unlocking preferential duty rates under applicable bilateral trade agreements.",
  },
  {
    icon: Leaf,
    title: "Phytosanitary Certificate",
    description:
      "Issued by the plant-protection authority to certify that agricultural produce is pest-free and compliant with your destination country's import regulations.",
  },
  {
    icon: Ship,
    title: "Bill of Lading",
    description:
      "The carrier's contract of carriage and title document, released once your container is loaded and the vessel is confirmed on its sailing schedule.",
  },
  {
    icon: ShieldCheck,
    title: "Marine Insurance Certificate",
    description:
      "Cargo cover arranged on CIF terms, protecting the full consignment value against loss or damage across the entire ocean voyage.",
  },
  {
    icon: FlaskConical,
    title: "Lab Analysis Report",
    description:
      "Accredited-laboratory results for moisture, purity, pesticide residue and microbial safety — attached to every lot before it ever ships.",
  },
];

const incoterms = [
  {
    code: "FOB",
    icon: Ship,
    label: "Free On Board",
    description:
      "We deliver your goods cleared for export and loaded onto the vessel at the Indian port. Ocean freight and insurance onward are arranged by you.",
  },
  {
    code: "CIF",
    icon: ShieldCheck,
    label: "Cost, Insurance & Freight",
    description:
      "We cover the goods, ocean freight and marine insurance all the way to your destination port — the simplest, most hands-off option for buyers.",
  },
  {
    code: "CFR",
    icon: Truck,
    label: "Cost & Freight",
    description:
      "We pay for the goods and ocean freight to your destination port, while you arrange the marine insurance cover for the sea voyage.",
  },
];

export default function ExportProcessPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Export Process", url: "/export-process" },
        ]}
      />

      <PageHero
        eyebrow="How We Work"
        title="A transparent, end-to-end export process"
        description="From your first inquiry to the container docking at your port, every stage is documented, tracked and handled by one accountable team. No surprises, no hidden steps — just a predictable path to your shipment."
        crumbs={[{ label: "Export Process" }]}
        bgImage="/images/export-process.png"
        bgAlt="Agricultural export logistics — container ship, cargo plane and produce"
      >
        <div className="flex flex-wrap gap-2">
          {[
            "8 clear stages",
            "~18 days to sailing",
            "Full documentation",
            "Live shipment tracking",
          ].map((chip) => (
            <span
              key={chip}
              className="rounded-full border border-border bg-background/70 px-3.5 py-1.5 text-sm font-medium text-muted-foreground backdrop-blur"
            >
              {chip}
            </span>
          ))}
        </div>
      </PageHero>

      {/* Process timeline */}
      <section className="section-padding">
        <div className="container-wide">
          <SectionHeading
            eyebrow="The Journey"
            title="From inquiry to delivery, handled end to end"
            description="Eight deliberate steps that keep you informed and in control at every stage — with clear ownership and a realistic timeline for each."
            className="mb-16"
          />
          <ProcessTimeline steps={processSteps as ProcessStep[]} />
        </div>
      </section>

      {/* Documentation we handle */}
      <section className="section-padding bg-secondary/30">
        <div className="container-wide">
          <SectionHeading
            eyebrow="Export Documentation"
            title="Every document, prepared and verified for you"
            description="Export paperwork is where most shipments stall. Our compliance desk assembles, checks and couriers the complete document set so your goods clear customs without delay."
            className="mb-14"
          />
          <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {documents.map((doc) => (
              <StaggerItem key={doc.title}>
                <div className="group h-full rounded-2xl border border-border bg-card p-6 shadow-soft transition-all duration-500 hover:-translate-y-0.5 hover:border-ocean/30 hover:shadow-card">
                  <span className="grid size-12 place-items-center rounded-xl bg-ocean/10 text-ocean transition-colors duration-500 group-hover:bg-ocean group-hover:text-white">
                    <doc.icon className="size-6" strokeWidth={1.75} />
                  </span>
                  <h3 className="mt-5 font-display text-lg font-semibold tracking-tight">
                    {doc.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {doc.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Incoterms we support */}
      <section className="section-padding">
        <div className="container-wide">
          <SectionHeading
            eyebrow="Trade Terms"
            title="Incoterms we support"
            description="Choose the level of responsibility that suits your logistics setup. We quote clearly against each term so you always know exactly what is — and isn't — included in the price."
            className="mb-14"
          />
          <Stagger className="grid gap-6 md:grid-cols-3">
            {incoterms.map((term) => (
              <StaggerItem key={term.code}>
                <div className="flex h-full flex-col rounded-3xl border border-border bg-card p-8 shadow-soft transition-all duration-500 hover:-translate-y-0.5 hover:shadow-card">
                  <div className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl bg-emerald/10 text-emerald">
                      <term.icon className="size-6" strokeWidth={1.75} />
                    </span>
                    <Badge variant="ocean" className="font-mono tracking-wider">
                      {term.code}
                    </Badge>
                  </div>
                  <h3 className="mt-6 font-display text-xl font-semibold tracking-tight">
                    {term.label}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {term.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal variant="up" delay={0.1}>
            <p className="mt-10 text-center text-sm text-muted-foreground">
              Need EXW, DAP or door delivery instead?{" "}
              <Link
                href="/contact?type=quote"
                className="font-semibold text-ocean underline-offset-4 hover:underline"
              >
                Ask our export desk
              </Link>{" "}
              — we tailor terms to your route.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Reassurance band */}
      <section className="section-padding bg-secondary/30">
        <div className="container-wide grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal variant="left">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-card">
              <Image
                src={img(IMG.containersPort, 1000)}
                alt="Export containers staged at port ready for loading"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/50 to-transparent" />
            </div>
          </Reveal>

          <div>
            <SectionHeading
              align="left"
              eyebrow="Always Supported"
              title="A dedicated export desk on every order"
              description="From your first inquiry to final delivery, a single point of contact owns your shipment — documentation, compliance and logistics handled in one place, so nothing falls through the cracks."
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: Clock,
                  title: "One-business-day response",
                  text: "Every message answered within one working day, with clear next steps and honest timelines.",
                },
                {
                  icon: Headset,
                  title: "Single point of contact",
                  text: "One accountable trade manager from quotation to delivered container — no handoffs, no confusion.",
                },
              ].map((item) => (
                <Reveal key={item.title} variant="up" delay={0.05}>
                  <div className="flex h-full gap-3 rounded-2xl border border-border bg-card p-5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald/10 text-emerald">
                      <item.icon className="size-5" strokeWidth={1.75} />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold">{item.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {item.text}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal variant="up" delay={0.1}>
              <Button asChild variant="default" className="mt-8">
                <Link href="/contact">
                  Talk to our export desk
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </Reveal>
          </div>
        </div>
      </section>

      <CtaBand primaryLabel="Start an Inquiry" primaryHref="/contact?type=quote" />
    </>
  );
}
