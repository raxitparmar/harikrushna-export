import Image from "next/image";
import { Eye, Target } from "lucide-react";

import company from "@/data/company.json";
import type { Stat, ValueProp } from "@/lib/types";
import { IMG, img } from "@/lib/images";
import { cn } from "@/lib/utils";
import { pageMetadata } from "@/lib/seo";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/common/reveal";
import { Stagger, StaggerItem } from "@/components/common/stagger";
import { SectionHeading } from "@/components/common/section-heading";
import { PageHero } from "@/components/common/page-hero";
import { BreadcrumbJsonLd } from "@/components/common/structured-data";
import { ValueProps } from "@/components/sections/value-props";
import { StatsBand } from "@/components/sections/stats-band";
import { CtaBand } from "@/components/sections/cta-band";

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
      />

      {/* 1) Story */}
      <section className="section-padding">
        <div className="container-wide grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal variant="left">
            <div className="relative">
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl shadow-card">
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
              <div className="absolute -left-4 -top-4 hidden size-24 rounded-2xl border border-emerald/20 bg-emerald/5 sm:block" />
            </div>
          </Reveal>

          <div>
            <SectionHeading
              align="left"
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
      <section className="section-padding bg-secondary/30">
        <div className="container-wide">
          <SectionHeading
            eyebrow="What Drives Us"
            title="Purpose that guides every container"
            description="Two principles shape how we source, grade and ship — and why buyers stay with us for the long term."
            className="mb-14"
          />
          <div className="grid gap-6 lg:grid-cols-2">
            <Reveal variant="up" delay={0.05}>
              <div className="group h-full rounded-3xl border border-border bg-card p-8 shadow-soft transition-shadow hover:shadow-card sm:p-10">
                <span className="grid size-14 place-items-center rounded-2xl bg-ocean/10 text-ocean">
                  <Target className="size-7" strokeWidth={1.75} aria-hidden />
                </span>
                <h3 className="mt-6 font-display text-2xl font-semibold text-foreground">
                  Our Mission
                </h3>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                  {company.about.mission}
                </p>
              </div>
            </Reveal>
            <Reveal variant="up" delay={0.1}>
              <div className="group h-full rounded-3xl border border-border bg-card p-8 shadow-soft transition-shadow hover:shadow-card sm:p-10">
                <span className="grid size-14 place-items-center rounded-2xl bg-emerald/10 text-emerald">
                  <Eye className="size-7" strokeWidth={1.75} aria-hidden />
                </span>
                <h3 className="mt-6 font-display text-2xl font-semibold text-foreground">
                  Our Vision
                </h3>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                  {company.about.vision}
                </p>
              </div>
            </Reveal>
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
            className="mb-16"
          />

          <Stagger className="relative mx-auto max-w-4xl">
            {/* Spine */}
            <div className="pointer-events-none absolute bottom-2 left-6 top-2 w-px bg-gradient-to-b from-ocean/40 via-border to-transparent lg:left-1/2 lg:-translate-x-1/2" />

            {company.milestones.map((milestone, index) => {
              const left = index % 2 === 0;
              return (
                <StaggerItem key={milestone.year}>
                  <div className="relative pb-10 pl-16 last:pb-0 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-10 lg:pb-16 lg:pl-0">
                    {/* Year marker */}
                    <div className="absolute left-0 top-1 lg:static lg:order-2 lg:col-start-2 lg:flex lg:justify-center">
                      <span className="grid size-12 place-items-center rounded-full border border-ocean/25 bg-background font-display text-sm font-semibold text-ocean shadow-soft">
                        {milestone.year}
                      </span>
                    </div>

                    {/* Card */}
                    <div
                      className={cn(
                        "rounded-2xl border border-border bg-card p-6 shadow-soft transition-shadow hover:shadow-card",
                        left
                          ? "lg:order-1 lg:col-start-1 lg:text-right"
                          : "lg:order-3 lg:col-start-3",
                      )}
                    >
                      <Badge variant="ocean" className="mb-3">
                        {milestone.year}
                      </Badge>
                      <h3 className="font-display text-lg font-semibold text-foreground">
                        {milestone.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {milestone.description}
                      </p>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </section>

      {/* 4) Values */}
      <section className="section-padding bg-secondary/30">
        <div className="container-wide">
          <SectionHeading
            eyebrow="What We Stand For"
            title="The values behind every shipment"
            description="These commitments are not a wall poster — they are the operating standard we hold ourselves to on every order."
            className="mb-14"
          />
          <ValueProps values={company.values as ValueProp[]} />
        </div>
      </section>

      {/* 5) Founder's message */}
      <section className="section-padding">
        <div className="container-wide">
          <Reveal variant="up">
            <div className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl border border-border bg-card p-8 shadow-soft sm:p-12">
              <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-emerald/5" />
              <div className="relative flex flex-col items-center gap-8 sm:flex-row sm:items-start">
                <div className="flex shrink-0 flex-col items-center gap-3 text-center">
                  <div className="grid size-24 place-items-center rounded-3xl bg-navy-900 font-display text-2xl font-bold text-white shadow-card">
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
                  <blockquote className="mt-4 font-display text-xl font-medium leading-relaxed text-foreground sm:text-2xl">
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

      {/* 6) Stats */}
      <StatsBand stats={company.stats as Stat[]} tone="dark" />

      {/* 7) CTA */}
      <CtaBand />
    </>
  );
}
