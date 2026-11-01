import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Globe2, PlayCircle, Sprout } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/reveal";

const highlights = [
  { icon: Sprout, title: "Rooted in Purity", text: "Handpicked from the finest farms." },
  { icon: BadgeCheck, title: "Certified Excellence", text: "APEDA & FSSAI certified standards." },
  { icon: Globe2, title: "Global Delivery", text: "Fast, reliable air and sea logistics." },
];

export function Hero() {
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-background">
      {/* Full-bleed globe background (no animation) */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/hero-bg.jpeg"
          alt="Global trade routes connecting continents"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        {/* Bright scrims — fade to white on the left (behind text) and top/bottom */}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/40" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-transparent to-background/75" />
      </div>

      {/* Content — left aligned */}
      <div className="container-wide relative z-10 py-24 md:py-28">
        <div className="max-w-2xl">
          <Reveal variant="up">
            <span className="eyebrow">
              <span className="inline-block h-px w-8 bg-ocean-500/70" />
              Global Agricultural Exports
            </span>
          </Reveal>

          <Reveal variant="up" delay={0.08}>
            <h1 className="mt-5 font-display text-4xl/[1.1] font-semibold tracking-tight text-foreground sm:text-5xl/[1.1] md:text-6xl/[1.1] lg:text-[4.15rem]/[1.1]">
              Nurtured by Nature,
              <br className="hidden sm:block" /> Delivered to the{" "}
              <span className="text-gradient">World.</span>
            </h1>
          </Reveal>

          <Reveal variant="up" delay={0.16}>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Bringing the finest flavors, rich heritage, and premium
              agricultural produce of India straight to your doorstep—with
              unmatched quality and global trust.
            </p>
          </Reveal>

          <Reveal variant="up" delay={0.24}>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild variant="ocean" size="lg" className="w-full sm:w-auto">
                <Link href="/products">
                  Explore Products
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                <Link href="/contact?type=quote">
                  <PlayCircle className="size-4" />
                  Get a Quote
                </Link>
              </Button>
            </div>
          </Reveal>

          <Reveal variant="up" delay={0.32}>
            <ul className="mt-10 grid gap-5 sm:grid-cols-3 sm:gap-6">
              {highlights.map((item) => (
                <li key={item.title}>
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <item.icon className="size-4 shrink-0 text-emerald" />
                    {item.title}
                  </div>
                  <p className="mt-1 text-sm leading-snug text-muted-foreground">
                    {item.text}
                  </p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
