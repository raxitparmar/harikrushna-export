import Image from "next/image";
import { Eye, Sprout, Target } from "lucide-react";

import company from "@/data/company.json";
import type { Milestone, Stat, ValueProp } from "@/lib/types";
import { IMG, img } from "@/lib/images";
import { cn } from "@/lib/utils";
import { pageMetadata } from "@/lib/seo";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { PageHero } from "@/components/common/page-hero";
import { BreadcrumbJsonLd } from "@/components/common/structured-data";
import { ValueProps } from "@/components/sections/value-props";
import { StatsBand } from "@/components/sections/stats-band";
import { MilestoneTimeline } from "@/components/sections/milestone-timeline";
import { DashedLine, TINT_BG } from "@/components/home/primitives";

export const metadata = pageMetadata({
  title: "About Us",
  description: company.about.intro,
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "About Us", url: "/about" },
        ]}
      />

      <PageHero
        eyebrow="Our Story"
        title="A family trading house that became a global export partner"
        description={company.about.intro}
        crumbs={[{ label: "About Us" }]}
        image={img(IMG.spicesMarket, 2000)}
        imageAlt="Indian spices laid out in a traditional market"
      />

      {/* 1) Story — the photo column stretches to the height of the copy, so the two line up */}
      <section className="section-padding">
        <div className="container-wide grid gap-14 lg:grid-cols-12 lg:items-stretch lg:gap-16 xl:gap-20">
          <Reveal variant="left" className="lg:col-span-6">
            <div className="relative h-full">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-card lg:aspect-auto lg:h-full lg:min-h-[28rem]">
                <Image
                  src={img(IMG.warehouse, 1000)}
                  alt="Agricultural produce graded and packed for export"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/45 to-transparent" />
              </div>
              <div className="absolute -bottom-6 -right-4 w-52 rounded-2xl border border-border bg-background/90 p-5 shadow-elevated backdrop-blur sm:-right-6">
                <div className="eyebrow mb-1">Established</div>
                <div className="font-display text-4xl font-semibold text-navy-900 dark:text-white">
                  {company.established}
                </div>
                <div className="mt-1 text-sm text-muted-foreground">
                  Built one reliable shipment at a time
                </div>
              </div>
              <div className="absolute -left-4 -top-4 hidden size-24 place-items-center rounded-2xl border border-emerald/20 bg-emerald-50/90 text-emerald shadow-soft backdrop-blur sm:grid">
                <Sprout className="size-10" strokeWidth={1.5} aria-hidden />
              </div>
            </div>
          </Reveal>

          <div className="lg:col-span-6 lg:py-4">
            <SectionHeading
              eyebrow="The Harikrushna Story"
              title="From one founder's vision to a global catalogue"
            />
            <div className="mt-8 space-y-5">
              {company.about.story.map((paragraph, index) => (
                <Reveal key={index} variant="up" delay={0.05 * index}>
                  <p
                    className={cn(
                      "leading-relaxed text-muted-foreground",
                      index === 0
                        ? "text-lg text-foreground/90"
                        : "text-base",
                    )}
                  >
                    {paragraph}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2) Mission & Vision */}
      <section className={cn("section-padding", TINT_BG)}>
        <div className="container-wide">
          <SectionHeading
            eyebrow="What Drives Us"
            title="Purpose that guides every container"
            description="Two principles shape how we source, grade and ship — and why buyers stay with us for the long term."
            className="mb-12 md:mb-14"
          />
          <div className="grid gap-6 lg:grid-cols-2">
            {[
              { icon: Target, label: "Our Mission", text: company.about.mission },
              { icon: Eye, label: "Our Vision", text: company.about.vision },
            ].map((item, i) => (
              <Reveal key={item.label} variant="up" delay={0.05 * (i + 1)} className="h-full">
                <div className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-border bg-white p-8 transition-all duration-500 hover:-translate-y-1 hover:shadow-card sm:p-10">
                  <div className="flex items-start justify-between">
                    <span className="grid size-14 place-items-center rounded-2xl bg-navy-950 text-white transition-colors duration-500 group-hover:bg-emerald-500">
                      <item.icon className="size-7" strokeWidth={1.75} aria-hidden />
                    </span>
                    <span className="font-display text-sm font-bold tabular-nums text-navy-900/25">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-8 font-display text-2xl/[1.25] font-semibold tracking-tight text-navy-950">
                    {item.label}
                  </h3>
                  <DashedLine className="mt-4 w-12 text-navy-900/30" />
                  <p className="mt-4 text-base/[1.7] text-muted-foreground">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3) Milestones */}
      <section className="section-padding">
        <div className="container-wide">
          <SectionHeading
            eyebrow="Our Journey"
            title="Milestones that shaped who we are"
            description="Steady, deliberate growth — from our first export registrations to a diverse catalogue serving buyers around the world."
            className="mb-14 md:mb-16"
          />

          <MilestoneTimeline milestones={company.milestones as Milestone[]} />
        </div>
      </section>

      {/* 4) Values */}
      <section className={cn("section-padding", TINT_BG)}>
        <div className="container-wide">
          <SectionHeading
            eyebrow="What We Stand For"
            title="The values behind every shipment"
            description="These commitments are not a wall poster — they are the operating standard we hold ourselves to on every order."
            className="mb-12 md:mb-14"
          />
          <ValueProps values={company.values as ValueProp[]} onTint />
        </div>
      </section>

      {/* 5) Stats — placed before the founder section so the page ends on white,
          not dark green running straight into the dark footer */}
      <StatsBand stats={company.stats as Stat[]} tone="dark" />

      {/* 6) Founder's message */}
      <section className="section-padding">
        <div className="container-wide">
          <Reveal variant="up">
            <div className="relative mx-auto max-w-4xl overflow-hidden rounded-[1.75rem] border border-border bg-white p-8 shadow-soft sm:p-12">
              <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-emerald/5" />
              <div className="relative flex flex-col items-center gap-8 sm:flex-row sm:items-start">
                <div className="flex shrink-0 flex-col items-center gap-3 text-center">
                  <div className="grid size-24 place-items-center rounded-3xl bg-navy-950 font-display text-2xl font-bold text-white shadow-card">
                    {company.founder
                      .split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("")}
                  </div>
                  <div>
                    <div className="font-display text-base font-semibold text-foreground">
                      {company.team[0].name}
                    </div>
                    <div className="text-sm font-medium text-ocean">
                      {company.team[0].role}
                    </div>
                  </div>
                </div>
                <div className="flex-1">
                  <span className="eyebrow">
                    <span className="inline-block h-px w-6 bg-ocean-500/70" />
                    From the Founder
                  </span>
                  <blockquote className="mt-4 font-display text-xl/[1.5] font-medium tracking-[-0.01em] text-navy-950 sm:text-2xl/[1.45]">
                    &ldquo;{company.about.vision}&rdquo;
                  </blockquote>
                  <p className="mt-5 leading-relaxed text-muted-foreground">
                    {company.team[0].bio}
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
