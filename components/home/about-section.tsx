import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye, Target, Wheat } from "lucide-react";

import company from "@/data/company.json";
import { IMG, img } from "@/lib/images";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/reveal";
import { Stagger, StaggerItem } from "@/components/common/stagger";
import { DashedLine, HomeHeading, SECTION_Y } from "./primitives";

const pillars = [
  { icon: Target, label: "Our Mission", text: company.about.mission },
  { icon: Eye, label: "Our Vision", text: company.about.vision },
];

export function AboutSection() {
  return (
    <section className={`relative overflow-hidden bg-background ${SECTION_Y}`}>
      <div className="container-wide grid items-center gap-14 lg:grid-cols-12 lg:gap-16 xl:gap-20">
        {/* Image composition — original design */}
        <Reveal variant="left" className="lg:col-span-6">
          <div className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-card">
              <Image
                src={img(IMG.farmerField, 1000)}
                alt="Farmer inspecting the harvest at the source"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/40 to-transparent" />
            </div>
            <div className="absolute -bottom-6 -right-4 w-48 rounded-2xl border border-border bg-background/90 p-5 shadow-elevated backdrop-blur sm:-right-6">
              <div className="font-display text-4xl font-semibold text-navy-900 dark:text-white">
                {company.established}
              </div>
              <div className="mt-1 text-sm text-muted-foreground">
                Trusted exports since day one
              </div>
            </div>
            <div className="absolute -left-4 -top-4 hidden size-24 place-items-center rounded-2xl border border-emerald/20 bg-emerald-50/90 text-emerald shadow-soft backdrop-blur sm:grid dark:bg-navy-950/80">
              <Wheat className="size-10" strokeWidth={1.5} />
            </div>
          </div>
        </Reveal>

        {/* Copy */}
        <div className="lg:col-span-6">
          <HomeHeading
            size="md"
            eyebrow="Who We Are"
            title="Rooted in the Soil, Bound by Trust."
            description={company.about.whoWeAre}
          />

          <Stagger className="mt-10 grid gap-8 sm:grid-cols-2 sm:gap-10" amount={0.08}>
            {pillars.map((item) => (
              <StaggerItem key={item.label}>
                <div className="relative pt-6">
                  <DashedLine className="absolute inset-x-0 top-0 text-navy-900/20" />
                  <span className="absolute left-0 top-0 h-0.5 w-10 -translate-y-1/4 rounded-full bg-emerald-500" />
                  <div className="flex items-center gap-2.5 text-ocean-700">
                    <item.icon className="size-5" strokeWidth={1.75} aria-hidden />
                    <span className="text-xs font-semibold uppercase tracking-[0.18em]">
                      {item.label}
                    </span>
                  </div>
                  <p className="mt-3 text-[15px]/[1.7] text-muted-foreground">{item.text}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>

          <Reveal variant="up" delay={0.1}>
            <Button asChild variant="default" size="lg" className="mt-10">
              <Link href="/about">
                Discover our story
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
