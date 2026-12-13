import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import quality from "@/data/quality.json";
import { IMG, img } from "@/lib/images";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/common/icon";
import { Reveal } from "@/components/common/reveal";
import { Stagger, StaggerItem } from "@/components/common/stagger";
import { DashedLine, HomeHeading, SECTION_Y, TINT_BG } from "./primitives";

export function QualitySection() {
  return (
    <section className={`relative overflow-hidden ${TINT_BG} ${SECTION_Y}`}>
      <div className="container-wide grid items-center gap-14 lg:grid-cols-12 lg:gap-16 xl:gap-20">
        <div className="order-2 lg:order-1 lg:col-span-7">
          <HomeHeading
            size="md"
            eyebrow="Quality Assurance"
            title="Certified quality, from farm to port"
            description="Every consignment is graded, lab-tested and inspected against international food-safety standards before it ever leaves our facility."
          />

          <Stagger className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2" amount={0.07}>
            {quality.pillars.map((pillar, i) => (
              <StaggerItem key={pillar.id}>
                <div className="relative flex gap-4 pt-6">
                  <DashedLine className="absolute inset-x-0 top-0 text-navy-900/20" />
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-emerald-600 shadow-soft ring-1 ring-border">
                    <Icon name={pillar.icon} className="size-5" />
                  </span>
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-xs font-bold tabular-nums text-navy-900/35">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <h3 className="font-display text-base/[1.35] font-semibold tracking-tight text-navy-950">
                        {pillar.title}
                      </h3>
                    </div>
                    <p className="mt-1.5 text-sm/[1.65] text-muted-foreground">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>

          <Reveal variant="up" delay={0.1}>
            <Button asChild variant="default" size="lg" className="mt-10">
              <Link href="/quality-assurance">
                Our quality standards
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </Reveal>
        </div>

        <Reveal variant="right" className="order-1 lg:order-2 lg:col-span-5">
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-card max-lg:aspect-[4/3] max-sm:aspect-[4/5]">
              <Image
                src={img(IMG.spicesMarket, 1000)}
                alt="Premium export spices being quality checked"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-navy-950/10 to-transparent" />

              {/* commitments — original glassy card */}
              <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-navy-950/60 p-4 backdrop-blur-md">
                <div className="flex items-center gap-4 text-white">
                  {quality.commitments.slice(0, 2).map((c) => (
                    <div key={c.label} className="flex-1">
                      <div className="font-display text-2xl font-semibold">
                        {c.value}
                      </div>
                      <div className="text-xs text-white/70">{c.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
