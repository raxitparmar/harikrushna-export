import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ClipboardCheck,
  FlaskConical,
  PackageCheck,
} from "lucide-react";

import company from "@/data/company.json";
import quality from "@/data/quality.json";
import type { ValueProp } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/reveal";
import { Stagger, StaggerItem } from "@/components/common/stagger";
import { SectionHeading } from "@/components/common/section-heading";
import { PageHero } from "@/components/common/page-hero";
import { BreadcrumbJsonLd } from "@/components/common/structured-data";
import { ValueProps } from "@/components/sections/value-props";
import { CtaBand } from "@/components/sections/cta-band";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Quality Assurance",
  description:
    "How Harikrushna Exports safeguards quality — trusted sourcing, cleaning and grading, and independent verification of every consignment before dispatch, backed by APEDA, FSSAI and Spices Board certification.",
  path: "/quality-assurance",
});

const flow = [
  {
    step: "01",
    icon: ClipboardCheck,
    title: "Intake Inspection",
    description:
      "Every incoming lot is sampled at the source and again on arrival — checked for grade, moisture and visible defects before it is accepted into our facility.",
  },
  {
    step: "02",
    icon: FlaskConical,
    title: "In-Process Grading",
    description:
      "Cleaning, de-stoning, colour-sorting and calibrated grading remove foreign matter and off-spec material, with lab samples drawn at each critical control point.",
  },
  {
    step: "03",
    icon: PackageCheck,
    title: "Pre-Shipment Testing",
    description:
      "A final quality panel plus independent pre-shipment inspection verify purity, cleanliness and packaging integrity before the container is sealed for export.",
  },
];

export default function QualityAssurancePage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Quality Assurance", url: "/quality-assurance" },
        ]}
      />

      <PageHero
        eyebrow="Quality Assurance"
        title="Certified quality, verified before every shipment"
        description="Quality is not a final checkpoint at Harikrushna Exports — it is engineered into every stage, from the farms we source from to the container that sails to your port."
        crumbs={[{ label: "Quality Assurance" }]}
      />

      {/* 1. Four pillars */}
      <section className="section-padding">
        <div className="container-wide">
          <SectionHeading
            eyebrow="Our Standards"
            title="Four pillars that safeguard every consignment"
            description="A layered quality system built on internationally recognised food-safety frameworks, applied consistently across every commodity we handle."
            className="mb-14"
          />
          <ValueProps values={quality.pillars as ValueProp[]} columns={4} />
        </div>
      </section>

      {/* 2. Commitments band */}
      <section className="section-padding bg-navy-900">
        <div className="container-wide">
          <Reveal variant="up">
            <div className="mx-auto max-w-2xl text-center">
              <span className="eyebrow justify-center text-ocean-300">
                <span className="inline-block h-px w-6 bg-ocean-400/70" />
                Our Commitment
              </span>
              <h2 className="mt-4 font-display text-3xl/[1.15] font-semibold tracking-tight text-white sm:text-4xl/[1.15]">
                Promises we hold ourselves to
              </h2>
            </div>
          </Reveal>

          <Stagger
            className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
            amount={0.08}
          >
            {quality.commitments.map((commitment) => (
              <StaggerItem key={commitment.label} className="h-full">
                <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/5 p-7 text-center backdrop-blur-sm transition-colors duration-500 hover:border-emerald/40">
                  {/* one line at every width — sized to fit the column (e.g. "Farm-direct") */}
                  <div className="whitespace-nowrap font-display text-4xl font-semibold tracking-tight text-white md:text-5xl lg:text-3xl xl:text-[2.5rem]">
                    {commitment.value}
                  </div>
                  <div className="mt-3 text-sm leading-relaxed text-white/70">
                    {commitment.label}
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* 3. Lab testing */}
      <section className="section-padding">
        <div className="container-wide grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal variant="left">
            <div className="relative">
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl shadow-card">
                <Image
                  src="/images/products/turmeric-finger.webp"
                  alt="Export-grade turmeric fingers checked and graded before packing"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/50 to-transparent" />
              </div>
              <div className="absolute -bottom-6 -left-4 flex items-center gap-3 rounded-2xl border border-border bg-background/90 p-5 shadow-elevated backdrop-blur sm:-left-6">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-emerald/10 text-emerald">
                  <FlaskConical className="size-5" strokeWidth={1.75} />
                </span>
                <div>
                  <div className="font-display text-lg font-semibold text-navy-900 dark:text-white">
                    Independent verification
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Every consignment checked before dispatch
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          <div>
            <SectionHeading
              align="left"
              eyebrow="Lab Testing"
              title="Independently verified, parameter by parameter"
              description="No consignment leaves without documented quality checks. Each batch is screened against a comprehensive checklist covering safety, purity and grade."
            />
            <Stagger
              className="mt-8 grid gap-3 sm:grid-cols-2"
              amount={0.05}
            >
              {quality.labChecks.map((check) => (
                <StaggerItem key={check}>
                  <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-soft">
                    <CheckCircle2
                      className="mt-0.5 size-5 shrink-0 text-emerald"
                      strokeWidth={1.75}
                    />
                    <span className="text-sm font-medium leading-snug text-foreground">
                      {check}
                    </span>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </section>

      {/* 4. Farm-to-port quality flow */}
      <section className="section-padding bg-secondary/30">
        <div className="container-wide">
          <SectionHeading
            eyebrow="From Farm to Port"
            title="Three inspection gates, zero surprises"
            description="Quality is checked, re-checked and documented at every hand-off — so what you order is exactly what arrives, shipment after shipment."
            className="mb-14"
          />

          <Stagger
            className="grid gap-6 md:grid-cols-3"
            amount={0.1}
          >
            {flow.map((stage) => (
              <StaggerItem key={stage.step} className="h-full">
                <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card p-8 shadow-soft transition-all duration-500 hover:-translate-y-1 hover:border-ocean/30 hover:shadow-card">
                  <div className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-xl bg-navy-900 text-white transition-transform duration-500 group-hover:scale-105">
                      <stage.icon className="size-6" strokeWidth={1.75} />
                    </span>
                    <span className="font-display text-4xl font-semibold text-border">
                      {stage.step}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-xl font-semibold tracking-tight">
                    {stage.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {stage.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* 5. Certifications strip */}
      <section className="section-padding">
        <div className="container-wide">
          <Reveal variant="scale">
            <div className="relative overflow-hidden rounded-[2rem] border border-border bg-card px-6 py-14 text-center shadow-soft sm:px-12">
              <div className="mx-auto flex max-w-2xl flex-col items-center">
                <span className="grid size-12 place-items-center rounded-2xl bg-emerald/10 text-emerald">
                  <BadgeCheck className="size-6" strokeWidth={1.75} />
                </span>
                <span className="eyebrow mt-6 justify-center">
                  <span className="inline-block h-px w-6 bg-ocean-500/70" />
                  Audited and accredited
                </span>
                <h2 className="mt-4 font-display text-3xl/[1.15] font-semibold tracking-tight text-foreground sm:text-4xl/[1.15]">
                  Backed by internationally recognised certifications
                </h2>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
                  Our registrations are maintained and renewed against India&apos;s
                  food-safety and export standards — so your compliance team can
                  source with confidence.
                </p>
              </div>

              <div className="mx-auto mt-9 flex max-w-3xl flex-wrap justify-center gap-2.5">
                {company.certifications.map((cert) => (
                  <Badge key={cert} variant="muted" className="px-4 py-1.5 text-sm">
                    {cert}
                  </Badge>
                ))}
              </div>

              <Button asChild variant="default" className="mt-9">
                <Link href="/certificates">
                  View our certificates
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
