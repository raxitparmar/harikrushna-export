import Link from "next/link";
import { ArrowRight, Mail, MessageCircle, Phone, Clock } from "lucide-react";

import company from "@/data/company.json";
import faqs from "@/data/faqs.json";
import type { FaqItem } from "@/lib/types";
import { pageMetadata } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/reveal";
import { BreadcrumbJsonLd } from "@/components/common/structured-data";
import { FaqSection } from "@/components/sections/faq-section";
import { CtaBand } from "@/components/sections/cta-band";
import { TINT_BG } from "@/components/home/primitives";
import { IMG, img } from "@/lib/images";
import { HeroChip, PageHero } from "@/components/common/page-hero";

export const metadata = pageMetadata({
  title: "FAQ",
  description:
    "Answers to the questions importers and distributors ask most — covering products and grades, orders and pricing, shipping, payment terms, documentation and certifications for exports from Harikrushna Exports.",
  path: "/faq",
});

const categoryCount = new Set((faqs as FaqItem[]).map((f) => f.category)).size;
const waLink = `https://wa.me/${company.contact.whatsapp}`;

export default function FaqPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "FAQ", url: "/faq" },
        ]}
      />

      <PageHero
        eyebrow="Help Center"
        title="Frequently asked questions"
        description="Everything importers, distributors and retail buyers need to know before the first container ships — from product grades and MOQs to Incoterms, payment terms and export documentation."
        crumbs={[{ label: "FAQ" }]}
        image={img(IMG.containerShip, 2000)}
        imageAlt="Aerial view of a container port with ships and cranes"
      >
        <div className="flex flex-wrap gap-2.5">
          <HeroChip>{faqs.length} answers</HeroChip>
          <HeroChip>{categoryCount} topics covered</HeroChip>
          <HeroChip>Export desk replies within 1 business day</HeroChip>
        </div>
      </PageHero>

      {/* FAQ list */}
      <section className="section-padding">
        <div className="container-wide">
          <FaqSection faqs={faqs as FaqItem[]} />
        </div>
      </section>

      {/* Still have questions? */}
      <section className={`section-padding ${TINT_BG}`}>
        <div className="container-wide">
          <Reveal variant="up">
            <div className="overflow-hidden rounded-[1.75rem] border border-border bg-white">
              <div className="grid gap-10 p-8 sm:p-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:p-14">
                {/* Copy */}
                <div className="flex flex-col justify-center">
                  <span className="eyebrow">
                    <span className="inline-block h-px w-6 bg-ocean-500/70" />
                    We&rsquo;re here to help
                  </span>
                  <h2 className="mt-5 font-display text-[2rem]/[1.12] font-semibold tracking-[-0.03em] text-navy-950 sm:text-[2.5rem]/[1.1]">
                    Still have questions?
                  </h2>
                  <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
                    If your question isn&rsquo;t answered above, our export team
                    is glad to help with specifications, samples, pricing and
                    country-specific compliance. Reach out however suits you best.
                  </p>

                  <dl className="mt-8 grid gap-5 sm:grid-cols-2">
                    <div>
                      <dt className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Phone className="size-4 text-ocean" />
                        Call the desk
                      </dt>
                      <dd className="mt-1.5 text-sm text-muted-foreground">
                        <a
                          href={`tel:${company.contact.phone.replace(/\s+/g, "")}`}
                          className="transition-colors hover:text-ocean"
                        >
                          {company.contact.phone}
                        </a>
                      </dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Clock className="size-4 text-ocean" />
                        Office hours
                      </dt>
                      <dd className="mt-1.5 text-sm text-muted-foreground">
                        {company.contact.hours[0].time}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Actions */}
                <div className={`flex flex-col justify-center gap-3 rounded-[1.5rem] p-6 sm:p-8 ${TINT_BG}`}>
                  <Button asChild variant="default" size="lg" className="w-full justify-between">
                    <a href={`mailto:${company.contact.email}`}>
                      <span className="flex items-center gap-2.5">
                        <Mail className="size-4" />
                        Email our export desk
                      </span>
                      <ArrowRight className="size-4 opacity-70" />
                    </a>
                  </Button>

                  <Button asChild variant="emerald" size="lg" className="w-full justify-between">
                    <a href={waLink} target="_blank" rel="noopener noreferrer">
                      <span className="flex items-center gap-2.5">
                        <MessageCircle className="size-4" />
                        Chat on WhatsApp
                      </span>
                      <ArrowRight className="size-4 opacity-70" />
                    </a>
                  </Button>

                  <Button asChild variant="outline" size="lg" className="w-full justify-between">
                    <Link href="/contact">
                      <span className="flex items-center gap-2.5">
                        Send a detailed inquiry
                      </span>
                      <ArrowRight className="size-4 opacity-70" />
                    </Link>
                  </Button>

                  <p className="mt-1 text-center text-xs text-muted-foreground">
                    Prefer email? Write to{" "}
                    <a
                      href={`mailto:${company.contact.email}`}
                      className="font-medium text-ocean transition-colors hover:underline"
                    >
                      {company.contact.email}
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
