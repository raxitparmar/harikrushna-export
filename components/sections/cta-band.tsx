import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/reveal";

export function CtaBand({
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
    <section className="section-padding">
      <div className="container-wide">
        <Reveal variant="scale">
          <div className="relative overflow-hidden rounded-[2rem] bg-navy-900 px-6 py-16 text-center shadow-elevated sm:px-16 md:py-20">
            <div className="pointer-events-none absolute inset-0 opacity-[0.18]">
              <div className="absolute inset-0 bg-grid-fade [background-size:40px_40px]" />
              <div className="absolute -left-10 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-ocean/50 blur-3xl" />
              <div className="absolute -right-10 top-0 h-72 w-72 rounded-full bg-emerald/40 blur-3xl" />
            </div>
            <div className="relative mx-auto max-w-2xl">
              <h2 className="font-display text-3xl/tight font-semibold tracking-tight text-white sm:text-4xl/tight">
                {title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-white/70 sm:text-lg">
                {description}
              </p>
              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button asChild variant="ocean" size="lg" className="w-full sm:w-auto">
                  <Link href={primaryHref}>
                    {primaryLabel}
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="w-full border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white sm:w-auto"
                >
                  <Link href={secondaryHref}>{secondaryLabel}</Link>
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
