import Image from "next/image";

import company from "@/data/company.json";
import type { ValueProp } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/common/icon";
import { Stagger, StaggerItem } from "@/components/common/stagger";
import { DashedLine, SectionKicker, SECTION_Y } from "./primitives";

export function WhySection() {
  const values = company.values as ValueProp[];

  return (
    <section className={`relative bg-background ${SECTION_Y}`}>
      <div className="container-wide">
        <Stagger
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 xl:grid-rows-2"
          amount={0.08}
        >
          {/* Banner tile — the section heading lives on the harvest photo */}
          <StaggerItem className="md:col-span-2 xl:row-span-2">
            <div className="relative isolate flex h-full min-h-[36rem] flex-col overflow-hidden rounded-[1.75rem] p-6 pb-44 sm:min-h-[34rem] sm:p-10 sm:pb-40 lg:p-12 xl:min-h-[42rem] xl:pb-56">
              <Image
                src="/images/why-harikrushna.jpg"
                alt="Golden rice paddy ready for harvest at dawn"
                fill
                sizes="(max-width: 1280px) 100vw, 50vw"
                className="-z-10 object-cover object-[center_40%]"
              />
              {/* misty-morning wash keeps the copy crisp over the sky; the paddy stays golden below */}
              <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white/90 via-white/80 via-55% to-transparent to-[88%] sm:via-white/70 sm:via-50% sm:to-80% xl:via-white/60 xl:via-45% xl:to-75%" />
              <div className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-navy-950/35 to-transparent" />

              <SectionKicker label="Why Harikrushna" />
              <h2 className="mt-6 font-display text-[2.125rem]/[1.1] font-semibold tracking-[-0.03em] text-navy-950 sm:text-[2.75rem]/[1.1] lg:text-[3.25rem]/[1.1]">
                Your trust is our greatest harvest.
              </h2>
              <p className="mt-5 max-w-xl text-base/[1.7] text-navy-900/80 sm:text-lg/[1.65]">
                Beyond contracts and logistics, we pour our hearts into
                protecting your supply chain. We carefully handpick, rigorously
                test, and safely deliver every grain—treating your business with
                the very same devotion we give to our own land.
              </p>
            </div>
          </StaggerItem>

          {/* Value tiles */}
          {values.map((value, i) => (
            <StaggerItem key={value.id} className="h-full">
              <div
                className={cn(
                  "group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-card sm:p-7",
                  i === 1 || i === 2
                    ? "border-transparent bg-[hsl(75_32%_95.5%)]"
                    : "border-border bg-white",
                )}
              >
                <div className="flex items-start justify-between">
                  <span className="grid size-12 place-items-center rounded-2xl bg-navy-950 text-white transition-colors duration-500 group-hover:bg-emerald-500">
                    <Icon name={value.icon} className="size-6" />
                  </span>
                  <span className="font-display text-sm font-bold tabular-nums text-navy-900/25">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                {value.label && (
                  <span className="mt-7 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-600">
                    {value.label}
                  </span>
                )}
                <h3 className="mt-2 font-display text-xl/[1.3] font-semibold tracking-tight text-navy-950">
                  {value.title}
                </h3>
                <DashedLine className="mt-4 w-12 text-navy-900/30" />
                <p className="mt-4 text-sm/[1.7] text-muted-foreground">
                  {value.description}
                </p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
