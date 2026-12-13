import company from "@/data/company.json";
import type { Service } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/common/icon";
import { Stagger, StaggerItem } from "@/components/common/stagger";
import { Corrugation, DashedLine, HomeHeading, SECTION_Y } from "./primitives";

type Variant = "dark" | "warm" | "plain";

function variantFor(i: number, total: number): Variant {
  if (i === 0) return "dark";
  if (i === total - 1) return "warm";
  return "plain";
}

export function ServicesSection() {
  const services = company.services as Service[];
  const total = services.length;

  return (
    <section className={`relative bg-background ${SECTION_Y}`}>
      <div className="container-wide">
        <HomeHeading
          layout="split"
          eyebrow="What We Offer"
          title="Flexible export services, built around you"
          description="From single-product bulk loads to consolidated mix containers and air-freighted fresh produce — we tailor the service to your market."
        />

        <Stagger
          className="mt-12 grid gap-4 md:grid-cols-2 lg:mt-14 lg:grid-cols-4"
          amount={0.07}
        >
          {services.map((service, i) => {
            const variant = variantFor(i, total);
            const wide = variant !== "plain";
            const num = String(i + 1).padStart(2, "0");
            return (
              <StaggerItem
                key={service.id}
                className={cn("h-full", wide && "md:col-span-2")}
              >
                <article
                  className={cn(
                    "group relative isolate flex h-full flex-col overflow-hidden rounded-[1.5rem] p-6 transition-all duration-500 hover:-translate-y-1 sm:p-7 md:min-h-[15rem] lg:min-h-[17.5rem]",
                    variant === "dark" && "bg-navy-950 text-white shadow-card",
                    variant === "warm" && "bg-emerald-50 ring-1 ring-inset ring-emerald-100 hover:shadow-card",
                    variant === "plain" && "border border-border bg-white hover:border-ocean/30 hover:shadow-card",
                  )}
                >
                  {/* decoration for the wide tiles */}
                  {variant === "dark" && (
                    <>
                      <Corrugation
                        tone="dark"
                        className="inset-y-0 right-0 -z-10 w-3/5 [mask-image:linear-gradient(to_left,black_20%,transparent)]"
                      />
                      <div className="absolute -right-16 -top-20 -z-10 size-72 rounded-full bg-ocean-500/25 blur-3xl" />
                    </>
                  )}
                  <div className="flex items-start justify-between">
                    <span
                      className={cn(
                        "grid size-12 place-items-center rounded-2xl transition-transform duration-500 group-hover:scale-105",
                        variant === "dark" && "bg-white/10 text-emerald-300 ring-1 ring-inset ring-white/15",
                        variant === "warm" && "bg-emerald-500 text-white",
                        variant === "plain" && "bg-navy-950 text-white",
                      )}
                    >
                      <Icon name={service.icon} className="size-6" />
                    </span>
                    {wide && (
                      <span className="mx-6 hidden flex-1 items-center self-center sm:flex">
                        <DashedLine
                          dash={7}
                          gap={7}
                          className={cn(
                            "h-[2px] w-full",
                            variant === "dark" ? "text-white/20" : "text-emerald-300",
                          )}
                        />
                      </span>
                    )}
                    <span
                      className={cn(
                        "font-display font-semibold tabular-nums tracking-[-0.04em]",
                        wide ? "text-6xl/none" : "text-4xl/none",
                        variant === "dark" && "text-white/15",
                        variant === "warm" && "text-emerald-200",
                        variant === "plain" && "text-navy-900/[0.08] transition-colors duration-500 group-hover:text-ocean/20",
                      )}
                    >
                      {num}
                    </span>
                  </div>

                  <div className={cn("mt-auto pt-7 md:pt-10", wide && "md:max-w-[26rem]")}>
                    <h3
                      className={cn(
                        "font-display font-semibold tracking-tight",
                        wide ? "text-2xl/[1.25]" : "text-xl/[1.3]",
                        variant === "dark" ? "text-white" : "text-navy-950",
                      )}
                    >
                      {service.title}
                    </h3>
                    <p
                      className={cn(
                        "mt-2.5 text-sm/[1.7]",
                        variant === "dark" ? "text-white/65" : "text-muted-foreground",
                      )}
                    >
                      {service.description}
                    </p>
                  </div>
                </article>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
