import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Target, Eye, Wheat } from "lucide-react";

import company from "@/data/company.json";
import products from "@/data/products.json";
import news from "@/data/news.json";
import processSteps from "@/data/process.json";
import quality from "@/data/quality.json";
import authorities from "@/data/authorities.json";
import type {
  Authority,
  NewsItem,
  ProcessStep,
  Product,
  Service,
  Stat,
  ValueProp,
} from "@/lib/types";
import { IMG, img } from "@/lib/images";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { Icon } from "@/components/common/icon";
import { Hero } from "@/components/sections/hero";
import { WorldMap } from "@/components/sections/world-map";
import { LogoMarquee } from "@/components/sections/logo-marquee";
import { StatsBand } from "@/components/sections/stats-band";
import { FeaturedProducts } from "@/components/sections/featured-products";
import { ValueProps } from "@/components/sections/value-props";
import { ProcessTimeline } from "@/components/sections/process-timeline";
import { Services } from "@/components/sections/services";
import { LatestNews } from "@/components/sections/latest-news";
import { CtaBand } from "@/components/sections/cta-band";

export default function HomePage() {
  return (
    <>
      <Hero />

      {/* Global reach — animated world map */}
      <section className="section-padding overflow-hidden">
        <div className="container-wide">
          <SectionHeading
            eyebrow="Global Network"
            title="Connecting Indian Harvests to Global Markets."
            description="Experience seamless international trade lanes. We bridge our local networks with major distribution hubs across the Middle East, Europe, Africa, the Americas, and Asia-Pacific."
            className="mb-6"
          />
          <Reveal variant="scale">
            <div className="relative mx-auto max-w-5xl">
              <WorldMap />

              {/* Floating info cards */}
              <div
                className="absolute left-[1%] top-[12%] hidden animate-float items-center gap-3 rounded-2xl border border-border bg-background/85 px-4 py-3 shadow-card backdrop-blur-xl md:flex"
                style={{ animationDelay: "0s" }}
              >
                <span className="grid size-9 place-items-center rounded-xl bg-ocean/10 text-ocean">
                  <Icon name="Boxes" className="size-5" />
                </span>
                <div className="leading-tight">
                  <div className="text-sm font-semibold text-foreground">100+ Premium Products</div>
                  <div className="text-xs text-muted-foreground">Spanning 10 core categories.</div>
                </div>
              </div>

              <div
                className="absolute right-[1%] top-[20%] hidden animate-float items-center gap-3 rounded-2xl border border-border bg-background/85 px-4 py-3 shadow-card backdrop-blur-xl lg:flex"
                style={{ animationDelay: "1.2s" }}
              >
                <span className="grid size-9 place-items-center rounded-xl bg-emerald/10 text-emerald">
                  <Icon name="ShieldCheck" className="size-5" />
                </span>
                <div className="leading-tight">
                  <div className="text-sm font-semibold text-foreground">Certified Quality</div>
                  <div className="text-xs text-muted-foreground">Fully compliant with APEDA &amp; FSSAI.</div>
                </div>
              </div>

              <div
                className="absolute bottom-[14%] left-[6%] hidden animate-float items-center gap-3 rounded-2xl border border-border bg-background/85 px-4 py-3 shadow-card backdrop-blur-xl lg:flex"
                style={{ animationDelay: "2.1s" }}
              >
                <span className="grid size-9 place-items-center rounded-xl bg-navy-900 text-white">
                  <Icon name="Plane" className="size-5" />
                </span>
                <div className="leading-tight">
                  <div className="text-sm font-semibold text-foreground">Express Air Logistics</div>
                  <div className="text-xs text-muted-foreground">Optimized for fresh, perishable cargo.</div>
                </div>
              </div>
            </div>
          </Reveal>
          <div className="mt-6 text-center">
            <Button asChild variant="outline">
              <Link href="/global-presence">
                See our global presence
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <LogoMarquee
        logos={authorities as Authority[]}
        label="Registered & recognised by India's leading export & trade authorities"
      />

      {/* About preview */}
      <section className="section-padding">
        <div className="container-wide grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal variant="left">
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

          <div>
            <SectionHeading
              align="left"
              eyebrow="Who We Are"
              title="Rooted in the Soil, Bound by Trust."
              description={company.about.whoWeAre}
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { icon: "Target", label: "Our Mission", text: company.about.mission },
                { icon: "Eye", label: "Our Vision", text: company.about.vision },
              ].map((item) => (
                <Reveal key={item.label} variant="up" delay={0.05}>
                  <div className="rounded-2xl border border-border bg-card p-5">
                    <div className="flex items-center gap-2 text-ocean">
                      <Icon name={item.icon} className="size-5" />
                      <span className="text-sm font-semibold">{item.label}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {item.text}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal variant="up" delay={0.1}>
              <Button asChild variant="default" className="mt-8">
                <Link href="/about">
                  Discover our story
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </Reveal>
          </div>
        </div>
      </section>

      <FeaturedProducts products={products as Product[]} />

      {/* Why choose us — full-bleed harvest banner, then the value cards */}
      <section className="bg-secondary/30 pb-14 md:pb-16">
        <div className="relative isolate overflow-hidden">
          <Image
            src="/images/why-harikrushna.jpg"
            alt="Golden rice paddy ready for harvest at dawn"
            fill
            sizes="100vw"
            className="-z-10 object-cover object-[center_35%]"
          />
          {/* light wash keeps the heading legible over the field */}
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/80 via-background/70 to-background/10 md:via-background/55 md:to-transparent" />
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_90%_45%_at_50%_55%,hsl(var(--background)/0.8),transparent)] md:bg-[radial-gradient(ellipse_45%_50%_at_50%_55%,hsl(var(--background)/0.7),transparent)]" />
          <div className="container-wide py-24 md:py-32">
            <SectionHeading
              eyebrow="Why Harikrushna"
              title="Your trust is our greatest harvest."
              description="Beyond contracts and logistics, we pour our hearts into protecting your supply chain. We carefully handpick, rigorously test, and safely deliver every grain—treating your business with the very same devotion we give to our own land."
            />
          </div>
        </div>
        <div className="container-wide pt-14 md:pt-16">
          <ValueProps values={company.values as ValueProp[]} />
        </div>
      </section>

      <StatsBand stats={company.stats as Stat[]} tone="dark" />

      {/* Process preview */}
      <section className="section-padding">
        <div className="container-wide">
          <SectionHeading
            eyebrow="How We Work"
            title="From inquiry to delivery, handled end to end"
            description="A transparent, eight-step export process designed to keep you informed and in control at every stage."
            className="mb-16"
          />
          <ProcessTimeline steps={processSteps as ProcessStep[]} />
          <div className="mt-14 text-center">
            <Button asChild variant="outline">
              <Link href="/export-process">
                See the full process
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Quality preview */}
      <section className="section-padding bg-secondary/30">
        <div className="container-wide grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="order-2 lg:order-1">
            <SectionHeading
              align="left"
              eyebrow="Quality Assurance"
              title="Certified quality, from farm to port"
              description="Every consignment is graded, lab-tested and inspected against international food-safety standards before it ever leaves our facility."
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {quality.pillars.map((pillar) => (
                <Reveal key={pillar.id} variant="up" delay={0.04}>
                  <div className="flex gap-3 rounded-2xl border border-border bg-card p-5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald/10 text-emerald">
                      <Icon name={pillar.icon} className="size-5" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold">{pillar.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal variant="up" delay={0.1}>
              <Button asChild variant="default" className="mt-8">
                <Link href="/quality-assurance">
                  Our quality standards
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </Reveal>
          </div>

          <Reveal variant="right" className="order-1 lg:order-2">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl shadow-card">
              <Image
                src={img(IMG.spicesMarket, 900)}
                alt="Premium export spices being quality checked"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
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
          </Reveal>
        </div>
      </section>

      <Services services={company.services as Service[]} />

      <LatestNews news={news as NewsItem[]} />

      <CtaBand />
    </>
  );
}
