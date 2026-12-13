import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/common/icon";
import { Reveal } from "@/components/common/reveal";
import { WorldMap } from "@/components/sections/world-map";
import { Corrugation, HomeHeading } from "./primitives";

const highlights = [
  {
    icon: "Boxes",
    title: "100+ Premium Products",
    text: "Spanning 10 core categories.",
    iconClass: "bg-ocean/10 text-ocean",
    position: "lg:left-[1%] lg:top-[10%]",
    delay: "0s",
  },
  {
    icon: "ShieldCheck",
    title: "Certified Quality",
    text: "Fully compliant with APEDA & FSSAI.",
    iconClass: "bg-emerald/10 text-emerald-600",
    position: "lg:right-[1%] lg:top-[18%]",
    delay: "1.2s",
  },
  {
    icon: "Plane",
    title: "Express Air Logistics",
    text: "Optimized for fresh, perishable cargo.",
    iconClass: "bg-navy-900 text-white",
    position: "lg:bottom-[12%] lg:left-[6%]",
    delay: "2.1s",
  },
];

function HighlightCard({
  item,
  floating = false,
}: {
  item: (typeof highlights)[number];
  floating?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl border px-4 py-3",
        floating
          ? cn(
              "absolute animate-float border-white/60 bg-white/95 shadow-elevated backdrop-blur-xl",
              item.position,
            )
          : "border-white/10 bg-white/[0.06]",
      )}
      style={floating ? { animationDelay: item.delay } : undefined}
    >
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-xl",
          floating ? item.iconClass : "bg-white/10 text-emerald-300",
        )}
      >
        <Icon name={item.icon} className="size-5" />
      </span>
      <div className="leading-tight">
        <div
          className={cn(
            "text-sm font-semibold",
            floating ? "text-navy-950" : "text-white",
          )}
        >
          {item.title}
        </div>
        <div
          className={cn(
            "mt-0.5 text-xs",
            floating ? "text-muted-foreground" : "text-white/60",
          )}
        >
          {item.text}
        </div>
      </div>
    </div>
  );
}

export function GlobalNetwork() {
  return (
    <section
      id="global-network"
      className="relative bg-background pb-6 pt-16 md:pb-8 md:pt-20 lg:pt-24"
    >
      <div className="container-wide">
        <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-navy-950 px-5 pb-6 pt-10 text-white shadow-elevated sm:rounded-[2.25rem] sm:px-10 sm:pb-10 sm:pt-14 lg:px-14 lg:pb-12 lg:pt-16">
          {/* Atmosphere */}
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -top-48 left-[20%] h-[26rem] w-[44rem] max-w-full rounded-full bg-ocean-500/25 blur-[120px]" />
            <div className="absolute -bottom-40 right-[-10%] h-80 w-[32rem] max-w-full rounded-full bg-emerald-500/10 blur-[120px]" />
            <div className="absolute inset-0 bg-[radial-gradient(hsl(0_0%_100%/0.06)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_45%,black,transparent)]" />
            <Corrugation
              tone="dark"
              className="inset-x-0 bottom-0 h-28 [mask-image:linear-gradient(to_top,black,transparent)]"
            />
          </div>

          <HomeHeading
            tone="dark"
            layout="stack"
            size="md"
            oneLine="title"
            eyebrow="Global Network"
            title="Connecting Indian Harvests to Global Markets."
            description="Experience seamless international trade lanes. We bridge our local networks with major distribution hubs across the Middle East, Europe, Africa, the Americas, and Asia-Pacific."
            action={
              <Button
                asChild
                variant="outline"
                className="border-white/20 bg-white/5 text-white hover:border-white/40 hover:bg-white/10 hover:text-white"
              >
                <Link href="/global-presence">
                  See our global presence
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />

          <Reveal variant="scale" className="relative mt-8 sm:mt-10 lg:mt-6">
            {/* text colour drives the map's dotted land texture */}
            <div className="relative mx-auto max-w-5xl text-ocean-100/70">
              <WorldMap />
              {highlights.map((item) => (
                <div key={item.title} className="hidden lg:block">
                  <HighlightCard item={item} floating />
                </div>
              ))}
            </div>
          </Reveal>

          {/* Same highlights as a tidy row below the map on smaller screens */}
          <ul className="mt-6 grid gap-3 sm:grid-cols-3 lg:hidden">
            {highlights.map((item) => (
              <li key={item.title}>
                <HighlightCard item={item} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
