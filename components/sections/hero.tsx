import Image from "next/image";
import Link from "next/link";
import { ArrowRight, PlayCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/reveal";

const trust = [
  "APEDA & FSSAI certified",
  "100+ products, 10 categories",
  "Air & sea freight worldwide",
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
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.04] tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-[4.15rem]">
              Delivering Premium
              <br className="hidden sm:block" /> Agricultural Products{" "}
              <span className="text-gradient">Across the Globe</span>
            </h1>
          </Reveal>

          <Reveal variant="up" delay={0.16}>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              From the farms of Gujarat and across India, Harikrushna Exports
              supplies premium rice, spices, pulses, oil seeds, grains and fresh
              produce — with certified quality and dependable logistics worldwide.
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
            <ul className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
              {trust.map((item) => (
                <li key={item} className="inline-flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-emerald" />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
