import Link from "next/link";
import { ArrowRight } from "lucide-react";

import processSteps from "@/data/process.json";
import type { ProcessStep } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/common/section-heading";
import { ProcessTimeline } from "@/components/sections/process-timeline";

/** "How We Work" — the original home page design, kept as the client prefers it. */
export function ProcessSection() {
  return (
    <section className="py-14 md:py-16">
      <div className="container-wide">
        <SectionHeading
          align="center"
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
  );
}
