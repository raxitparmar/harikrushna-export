import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/reveal";
import { Corrugation, DashedLine } from "./primitives";

export function FinalCta({
  title = "Ready to secure your premium agricultural supply?",
  description = "From initial sampling to final customs clearance, we handle your bulk shipments with absolute transparency and certified food safety standards. Reach out now to receive an accurate, tailored export quote within 24 hours.",
  primaryLabel = "Request an Export Quote",
  primaryHref = "/contact?type=quote",
  secondaryLabel = "Explore Our Harvest",
  secondaryHref = "/products",
}: {
  title?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
}) {
  return (
    <section className="bg-background py-16 md:py-20 lg:py-24">
      <div className="container-wide">
        <Reveal variant="scale">
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-navy-950 px-6 py-14 text-white shadow-elevated sm:rounded-[2.5rem] sm:px-12 sm:py-16 lg:px-16 lg:py-20">
            {/* container wall: ribs fade in from the right */}
            <Corrugation
              tone="dark"
              className="inset-0 -z-10 [mask-image:linear-gradient(100deg,transparent_25%,black_75%)]"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_55%_70%_at_0%_0%,hsl(var(--ocean)/0.35),transparent_70%),radial-gradient(ellipse_45%_60%_at_100%_100%,hsl(var(--emerald)/0.28),transparent_70%)]"
            />
            <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-1 bg-gradient-to-r from-ocean-500 via-emerald-400 to-emerald-600" />

            <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-8">
                <h2 className="font-display text-[2.125rem]/[1.1] font-semibold tracking-[-0.03em] sm:text-5xl/[1.1] lg:text-[3.5rem]/[1.1]">
                  {title}
                </h2>
                <p className="mt-6 max-w-2xl text-base/[1.7] text-white/70 sm:text-lg/[1.65]">
                  {description}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:flex-col lg:items-stretch">
                <Button
                  asChild
                  variant="emerald"
                  size="lg"
                  className="w-full shadow-[0_12px_40px_-12px_hsl(var(--emerald)/0.7)] sm:w-auto"
                >
                  <Link href={primaryHref}>
                    {primaryLabel}
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="w-full border-white/20 bg-white/5 text-white hover:border-white/40 hover:bg-white/10 hover:text-white sm:w-auto"
                >
                  <Link href={secondaryHref}>{secondaryLabel}</Link>
                </Button>
              </div>
            </div>

            {/* shipping route: origin → destination */}
            <div aria-hidden className="relative mt-12 flex items-center gap-3 sm:mt-14">
              <span className="size-3 shrink-0 rounded-full border-2 border-ocean-300" />
              <DashedLine dash={8} gap={8} className="h-[2px] flex-1 text-white/25" />
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-500 text-white ring-8 ring-emerald-500/15">
                <MapPin className="size-4" />
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
