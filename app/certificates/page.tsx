import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  FileCheck2,
  Globe2,
  ScanSearch,
  ShieldCheck,
} from "lucide-react";

import company from "@/data/company.json";
import certificates from "@/data/certificates.json";
import authorities from "@/data/authorities.json";
import type { Authority, Certificate } from "@/lib/types";
import { IMG, img } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/reveal";
import { Stagger, StaggerItem } from "@/components/common/stagger";
import { SectionHeading } from "@/components/common/section-heading";
import { PageHero } from "@/components/common/page-hero";
import { BreadcrumbJsonLd } from "@/components/common/structured-data";
import { CertificatesGallery } from "@/components/sections/certificates-gallery";
import { CtaBand } from "@/components/sections/cta-band";
import { TINT_BG } from "@/components/home/primitives";

export const metadata = pageMetadata({
  title: "Certificates & Accreditations",
  description:
    "Harikrushna Exports holds recognised Indian trade and food-safety registrations — APEDA, FSSAI, the Spices Board and Tea Board of India, IEC (DGFT), MSME, GST and a Dun & Bradstreet listing. View every credential and request certified copies.",
  path: "/certificates",
});

const heroHighlights = [
  { icon: ShieldCheck, label: `${certificates.length} active accreditations` },
  { icon: ScanSearch, label: "Audited annually by third parties" },
  { icon: FileCheck2, label: "Certified copies on request" },
];

const trustPoints = [
  {
    icon: ShieldCheck,
    title: "Recognised food safety",
    description:
      "Our FSSAI licence and independent pre-shipment quality checks mean every consignment is controlled to India's food-safety standards — a documented process from intake to loading.",
  },
  {
    icon: Globe2,
    title: "Smoother market access",
    description:
      "APEDA registration together with Spices Board and Tea Board memberships pre-clear our produce for regulated agricultural exports — helping your consignments move through customs with fewer holds.",
  },
  {
    icon: FileCheck2,
    title: "Documentation that travels",
    description:
      "Full certificate copies, inspection records and shipping documents accompany every consignment, giving your compliance and QA teams a complete, audit-ready paper trail.",
  },
];

export default function CertificatesPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Certificates", url: "/certificates" },
        ]}
      />

      <PageHero
        eyebrow="Accreditations"
        title="Certified quality you can verify"
        description="Our export operation is audited and accredited against the world's most rigorous food-safety and trade standards — so every consignment arrives with the paperwork, traceability and confidence your market requires."
        crumbs={[{ label: "Certificates" }]}
        image={img(IMG.warehouse, 2000)}
        imageAlt="Packed agricultural consignments ready for export"
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-white/80">
          {heroHighlights.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-2">
              <item.icon className="size-4 text-emerald-300" />
              {item.label}
            </span>
          ))}
        </div>
      </PageHero>

      {/* Certificates gallery */}
      <section className="section-padding">
        <div className="container-wide">
          <SectionHeading
            eyebrow="Our Certifications"
            title="Every credential, one click away"
            description="Tap any certificate to view its details. Each accreditation is maintained through regular third-party audits and renewed on schedule — never left to lapse."
            className="mb-14"
          />
          <CertificatesGallery certificates={certificates as Certificate[]} />
        </div>
      </section>

      {/* What the certifications mean for buyers */}
      {/* the photo column stretches to the height of the copy */}
      <section className={`section-padding ${TINT_BG}`}>
        <div className="container-wide grid gap-14 lg:grid-cols-12 lg:items-stretch lg:gap-16 xl:gap-20">
          <Reveal variant="left" className="lg:col-span-6">
            <div className="relative h-full">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-card lg:aspect-auto lg:h-full lg:min-h-[28rem]">
                <Image
                  src="/images/gallery/gallery-6.webp"
                  alt="Bagged produce stuffed into a container, certified and ready for dispatch"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/45 to-transparent" />
              </div>
              <div className="absolute -bottom-6 -right-4 flex items-center gap-3 rounded-2xl border border-border bg-background/90 p-5 shadow-elevated backdrop-blur sm:-right-6">
                <span className="grid size-11 place-items-center rounded-xl bg-navy-900 text-emerald-300">
                  <BadgeCheck className="size-6" />
                </span>
                <div>
                  <div className="font-display text-2xl font-semibold text-navy-900">
                    100%
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Consignments shipped with certificates
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          <div className="lg:col-span-6 lg:py-4">
            <SectionHeading
              eyebrow="What It Means For You"
              title={
                <>
                  Certifications that <span className="whitespace-nowrap">de-risk</span> your sourcing
                </>
              }
              description="Accreditations are only useful if they translate into fewer surprises for the buyer. Here is exactly what ours do for your business."
            />
            <div className="mt-8 flex flex-col gap-4">
              {trustPoints.map((point, i) => (
                <Reveal key={point.title} variant="up" delay={0.05 * i}>
                  <div className="flex gap-4 rounded-2xl border border-border bg-white p-5">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy-950 text-white">
                      <point.icon className="size-5" />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-foreground">
                        {point.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {point.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal variant="up" delay={0.15}>
              <Button asChild variant="default" className="mt-8">
                <Link href="/quality-assurance">
                  Explore our quality standards
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Accreditations at a glance */}
      <section className="section-padding">
        <div className="container-wide">
          <SectionHeading
            eyebrow="Registrations & Memberships"
            title="Recognised by the authorities that matter"
            description="From India's export promotion councils to the U.S. FDA, our registrations and memberships help clear your consignments for regulated markets."
            className="mb-12"
          />
          {/* 11 logos + the "request copies" tile fill every row at 3 and 4 columns; on phones
              (2 columns) the odd last logo and the tile each take a full row */}
          <Stagger className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {(authorities as Authority[]).map((authority, i, list) => (
              <StaggerItem
                key={authority.slug}
                className={cn("h-full", i === list.length - 1 && list.length % 2 === 1 && "col-span-2 sm:col-span-1")}
              >
                <div
                  title={authority.name}
                  className="flex h-full min-h-36 items-center justify-center rounded-[1.5rem] border border-border bg-white p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-card"
                >
                  <Image
                    src={authority.image}
                    alt={authority.name}
                    width={authority.width}
                    height={authority.height}
                    className="max-h-24 w-auto max-w-full object-contain"
                  />
                </div>
              </StaggerItem>
            ))}
            <StaggerItem className="col-span-2 h-full sm:col-span-1">
              <div className="flex h-full flex-col justify-between gap-5 rounded-[1.5rem] bg-navy-950 p-6 text-white">
                <p className="text-sm/[1.65] text-white/75">
                  Need a specific certificate or lab report for your import
                  documentation? Our compliance desk will send certified copies
                  within one business day.
                </p>
                <Button asChild variant="emerald" size="sm" className="self-start">
                  <Link href="/contact">
                    Request certified copies
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </StaggerItem>
          </Stagger>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
